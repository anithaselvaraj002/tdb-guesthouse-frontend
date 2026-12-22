import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cancelBooking,
  createBooking,
  getBookingsByPhone,
  getGuestHouses,
  getRoomAvailability,
} from "./api/mockApi";
import App from "./App";
import { formatDate } from "./utils/date";
import { languageStorageKey } from "./utils/i18n";
import type { BookingRecord, GuestHouse, RoomType } from "./types";
import type { BookingConfirmation } from "./types";

vi.mock("./api/mockApi", () => ({
  cancelBooking: vi.fn(),
  createBooking: vi.fn(),
  getBookingsByPhone: vi.fn(),
  getGuestHouses: vi.fn(),
  getRoomAvailability: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const firstNight = "2099-01-01";
const secondNight = "2099-01-02";

function room(name: string): RoomType {
  return {
    id: name,
    name,
    capacity: 2,
    total: 4,
    rate: 650,
    remaining: 4,
    checkInTime: "14:00",
  };
}

const houses: GuestHouse[] = [
  {
    id: "gh-1",
    name: "First guest house",
    location: "Thiruvananthapuram",
    nights: [
      { date: firstNight, rooms: [room("First-night room")] },
      { date: secondNight, rooms: [room("Second-night room")] },
    ],
  },
  {
    id: "gh-2",
    name: "Second guest house",
    location: "Thrissur",
    nights: [
      { date: secondNight, rooms: [room("Second-house room")] },
      { date: firstNight, rooms: [room("Second-house other night")] },
    ],
  },
];

const booking: BookingRecord = {
  bookingId: "TDB-1234567",
  houseId: "gh-1",
  houseName: "First guest house",
  date: firstNight,
  roomTypeId: "standard",
  roomTypeName: "Standard Room",
  checkInTime: "14:00",
  phone: "9876543210",
  rooms: 1,
  status: "confirmed",
};

describe("guest house selection", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    window.localStorage.removeItem(languageStorageKey);
    vi.clearAllMocks();
    vi.mocked(getGuestHouses).mockResolvedValue(houses);
    vi.mocked(getRoomAvailability).mockResolvedValue([room("Available room")]);
    vi.mocked(createBooking).mockResolvedValue({
      bookingId: "TDB-1234567",
      name: "Devotee Name",
      rooms: 1,
      roomType: "Available room",
    });
    vi.mocked(getBookingsByPhone).mockResolvedValue([]);
  });

  it("restores a guest house and night from a shared URL", async () => {
    window.history.replaceState(
      {},
      "",
      `/?houseId=gh-2&night=${secondNight}`,
    );

    render(<App />);

    await waitFor(() => {
      expect(screen.getByLabelText("Guest house")).toHaveValue("gh-2");
      expect(screen.getByLabelText("Select night")).toHaveValue(secondNight);
    });
    expect(await screen.findByText("Available room")).toBeInTheDocument();
    expect(getRoomAvailability).toHaveBeenCalledWith("gh-2", secondNight);
  });

  it("switches the interface and dates to Malayalam and remembers the choice", async () => {
    const user = userEvent.setup();
    const firstRender = render(<App />);
    await screen.findByLabelText("Guest house");
    await user.selectOptions(screen.getByLabelText("Language"), "ml");

    expect(screen.getByLabelText("ഭാഷ")).toHaveValue("ml");
    expect(
      screen.getByRole("heading", { name: "താമസം കണ്ടെത്തുക" }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText("അതിഥി മന്ദിരം")).toHaveValue("gh-1");
    expect(
      screen.getByLabelText("രാത്രി തിരഞ്ഞെടുക്കുക"),
    ).toHaveValue(firstNight);
    expect(
      screen.getByRole("button", { name: "മുറികൾ ബുക്ക് ചെയ്യുക" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("option", { name: formatDate(firstNight, "ml") }),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(languageStorageKey)).toBe("ml");
    expect(document.documentElement.lang).toBe("ml");

    firstRender.unmount();
    render(<App />);
    await screen.findByLabelText("ഭാഷ");
    expect(screen.getByLabelText("അതിഥി മന്ദിരം")).toBeInTheDocument();
  });

  it("completes a booking by keyboard and focuses the announced result", async () => {
    const user = userEvent.setup();
    render(<App />);
    await screen.findByRole("button", { name: /Available room/ });

    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText("Language"));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText("Guest house"));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText("Select night"));
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /Available room/ }),
    );
    await user.keyboard("{Enter}");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByLabelText("Devotee name"));
    await user.keyboard("Devotee Name");
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getAllByLabelText("Phone number")[0],
    );
    await user.keyboard("9876543210");
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("spinbutton"));
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Book rooms" }),
    );
    await user.keyboard("{Enter}");

    const confirmation = await screen.findByText(/Booking confirmed!/);
    expect(confirmation).toHaveAttribute("role", "status");
    expect(document.activeElement).toBe(confirmation);
  });

  it("marks required fields and focuses the first invalid field", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      await screen.findByRole("button", { name: /Available room/ }),
    );

    const nameInput = screen.getByLabelText("Devotee name");
    const phoneInput = screen.getAllByLabelText("Phone number")[0];
    const roomsInput = screen.getByRole("spinbutton");
    expect(nameInput).toBeRequired();
    expect(phoneInput).toBeRequired();
    expect(roomsInput).toBeRequired();

    await user.click(screen.getByRole("button", { name: "Book rooms" }));
    await waitFor(() => expect(nameInput).toHaveFocus());
    expect(nameInput).toHaveAttribute("aria-invalid", "true");

    await user.selectOptions(screen.getByLabelText("Language"), "ml");
    expect(screen.getByLabelText("ഭക്തന്റെ പേര്")).not.toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("announces booking success in the currently selected language", async () => {
    const user = userEvent.setup();
    let resolveBooking!: (confirmation: {
      bookingId: string;
      name: string;
      rooms: number;
      roomType: string;
    }) => void;
    vi.mocked(createBooking).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveBooking = resolve;
        }),
    );
    render(<App />);
    await user.click(
      await screen.findByRole("button", { name: /Available room/ }),
    );
    await user.type(screen.getByLabelText("Devotee name"), "Devotee Name");
    await user.type(
      screen.getAllByLabelText("Phone number")[0],
      "9876543210",
    );
    await user.click(screen.getByRole("button", { name: "Book rooms" }));

    await user.selectOptions(screen.getByLabelText("Language"), "ml");
    await act(async () =>
      resolveBooking({
        bookingId: "TDB-1234567",
        name: "Devotee Name",
        rooms: 1,
        roomType: "Available room",
      }),
    );

    expect(
      await screen.findByText(/ബുക്കിംഗ് സ്ഥിരീകരിച്ചു!/),
    ).toBeInTheDocument();
  });

  it("follows browser back to the previous night selection", async () => {
    const user = userEvent.setup();
    render(<App />);

    const nightSelect = await screen.findByLabelText("Select night");
    await waitFor(() => expect(nightSelect).toHaveValue(firstNight));
    const previousUrl = window.location.href;
    await user.selectOptions(nightSelect, secondNight);
    await waitFor(() =>
      expect(new URLSearchParams(window.location.search).get("night")).toBe(
        secondNight,
      ),
    );

    act(() => {
      window.history.replaceState(window.history.state, "", previousUrl);
      window.dispatchEvent(
        new PopStateEvent("popstate", { state: window.history.state }),
      );
    });

    await waitFor(() => expect(nightSelect).toHaveValue(firstNight));
    expect(new URLSearchParams(window.location.search).get("night")).toBe(
      firstNight,
    );
  });

  it("does not let a slow earlier selection replace the current rooms", async () => {
    const user = userEvent.setup();
    let resolveEarlier!: (rooms: RoomType[]) => void;
    let resolveCurrent!: (rooms: RoomType[]) => void;
    vi.mocked(getRoomAvailability).mockImplementation(
      (houseId: string) =>
        new Promise<RoomType[]>((resolve) => {
          if (houseId === "gh-1") resolveEarlier = resolve;
          else resolveCurrent = resolve;
        }),
    );
    window.history.replaceState(
      {},
      "",
      `/?houseId=gh-1&night=${firstNight}`,
    );

    render(<App />);
    await waitFor(() =>
      expect(getRoomAvailability).toHaveBeenCalledWith("gh-1", firstNight),
    );

    await user.selectOptions(screen.getByLabelText("Guest house"), "gh-2");
    await waitFor(() =>
      expect(getRoomAvailability).toHaveBeenCalledWith("gh-2", secondNight),
    );

    await act(async () => resolveCurrent([room("Current rooms")]));
    expect(await screen.findByText("Current rooms")).toBeInTheDocument();

    await act(async () => resolveEarlier([room("Stale rooms")]));
    expect(screen.queryByText("Stale rooms")).not.toBeInTheDocument();
    expect(screen.getByText("Current rooms")).toBeInTheDocument();
  });

  it("submits only once when the form is submitted twice while the request is pending", async () => {
    const user = userEvent.setup();
    let resolveBooking!: (confirmation: BookingConfirmation) => void;
    vi.mocked(createBooking).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveBooking = resolve;
        }),
    );

    render(<App />);
    await user.click(
      await screen.findByRole("button", { name: /Available room/ }),
    );
    await user.type(screen.getByLabelText("Devotee name"), "Devotee Name");
    await user.type(
      screen.getAllByLabelText("Phone number")[0],
      "9876543210",
    );

    const form = screen.getByLabelText("Devotee name").closest("form");
    if (!form) throw new Error("Booking form was not found.");
    act(() => {
      fireEvent.submit(form);
      fireEvent.submit(form);
    });

    expect(createBooking).toHaveBeenCalledTimes(1);
    await act(async () =>
      resolveBooking({
        bookingId: "TDB-1234567",
        name: "Devotee Name",
        rooms: 1,
        roomType: "Available room",
      }),
    );
    expect(await screen.findByText(/Booking confirmed!/)).toBeInTheDocument();
  });

  it("keeps form values after failure and retries with the same idempotency key", async () => {
    const user = userEvent.setup();
    vi.mocked(createBooking)
      .mockRejectedValueOnce(new Error("Temporary booking failure."))
      .mockResolvedValueOnce({
        bookingId: "TDB-7654321",
        name: "Devotee Name",
        rooms: 2,
        roomType: "Available room",
      });

    render(<App />);
      await user.click(
        await screen.findByRole("button", { name: /Available room/ }),
      );
    const nameInput = screen.getByLabelText("Devotee name");
    const phoneInput = screen.getAllByLabelText("Phone number")[0];
    const roomsInput = screen.getByRole("spinbutton");
    await user.type(nameInput, "Devotee Name");
    await user.type(phoneInput, "9876543210");
      await user.clear(roomsInput);
      await user.type(roomsInput, "2");

    await user.click(screen.getByRole("button", { name: "Book rooms" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Temporary booking failure.",
    );
    expect(nameInput).toHaveValue("Devotee Name");
    expect(phoneInput).toHaveValue("9876543210");
    expect(roomsInput).toHaveValue(2);

    await user.click(screen.getByRole("button", { name: "Book rooms" }));
    expect(await screen.findByText(/Booking confirmed!/)).toBeInTheDocument();

    const calls = vi.mocked(createBooking).mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls[1][0]).toEqual(calls[0][0]);
    expect(calls[1][1]).toBe(calls[0][1]);
  });

  it("uses a fallback idempotency key when crypto.randomUUID is unavailable", async () => {
    const user = userEvent.setup();
    vi.stubGlobal("crypto", {});
    vi.mocked(createBooking)
      .mockRejectedValueOnce(new Error("Temporary booking failure."))
      .mockResolvedValueOnce({
        bookingId: "TDB-7654321",
        name: "Devotee Name",
        rooms: 1,
        roomType: "Available room",
      });

    render(<App />);
    await user.click(
      await screen.findByRole("button", { name: /Available room/ }),
    );
    await user.type(screen.getByLabelText("Devotee name"), "Devotee Name");
    await user.type(
      screen.getAllByLabelText("Phone number")[0],
      "9876543210",
    );

    await user.click(screen.getByRole("button", { name: "Book rooms" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Temporary booking failure.",
    );
    await user.click(screen.getByRole("button", { name: "Book rooms" }));
    expect(await screen.findByText(/Booking confirmed!/)).toBeInTheDocument();

    const calls = vi.mocked(createBooking).mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls[0][1]).toMatch(/^booking-/);
    expect(calls[1][1]).toBe(calls[0][1]);
  });

  it("refreshes room availability after a booking is cancelled", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(getBookingsByPhone).mockResolvedValue([booking]);
    vi.mocked(cancelBooking).mockResolvedValue({
      ...booking,
      status: "cancelled",
    });
    render(<App />);
    await screen.findByText("Available room");
    const initialRequestCount =
      vi.mocked(getRoomAvailability).mock.calls.length;

    await user.type(screen.getAllByLabelText("Phone number")[1], booking.phone);
    await user.click(screen.getByRole("button", { name: "Find bookings" }));
    await screen.findByText(booking.houseName);
    await user.click(screen.getByRole("button", { name: "Cancel booking" }));

    await waitFor(() =>
      expect(getRoomAvailability).toHaveBeenCalledTimes(initialRequestCount + 1),
    );
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
  });
});

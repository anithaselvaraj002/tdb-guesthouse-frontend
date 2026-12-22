import "@testing-library/jest-dom/vitest";
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getGuestHouses, getRoomAvailability } from "./api/mockApi";
import App from "./App";
import type { GuestHouse, RoomType } from "./types";

vi.mock("./api/mockApi", () => ({
  createBooking: vi.fn(),
  getGuestHouses: vi.fn(),
  getRoomAvailability: vi.fn(),
}));

afterEach(cleanup);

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

describe("guest house selection", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    vi.clearAllMocks();
    vi.mocked(getGuestHouses).mockResolvedValue(houses);
    vi.mocked(getRoomAvailability).mockResolvedValue([room("Available room")]);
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
});

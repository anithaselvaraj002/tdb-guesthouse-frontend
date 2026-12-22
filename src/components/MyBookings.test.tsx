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
import { cancelBooking, getBookingsByPhone } from "../api/mockApi";
import type { BookingRecord } from "../types";
import MyBookings from "./MyBookings";

vi.mock("../api/mockApi", () => ({
  cancelBooking: vi.fn(),
  getBookingsByPhone: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const phone = "9876543210";

const futureBooking: BookingRecord = {
  bookingId: "TDB-1234567",
  houseId: "gh-1",
  houseName: "Sree Guest House",
  date: "2099-01-01",
  roomTypeId: "standard",
  roomTypeName: "Standard Room",
  checkInTime: "14:00",
  phone,
  rooms: 2,
  status: "confirmed",
};

const pastBooking: BookingRecord = {
  ...futureBooking,
  bookingId: "TDB-7654321",
  date: "2020-01-01",
};

describe("MyBookings", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "confirm").mockReturnValue(true);
    vi.mocked(getBookingsByPhone).mockResolvedValue([futureBooking]);
    vi.mocked(cancelBooking).mockResolvedValue({
      ...futureBooking,
      status: "cancelled",
    });
  });

  it("updates cancellation immediately and restores confirmed status on failure", async () => {
    const user = userEvent.setup();
    let rejectCancellation!: (error: Error) => void;
    vi.mocked(cancelBooking).mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectCancellation = reject;
        }),
    );
    render(<MyBookings />);

    await user.type(screen.getByLabelText("Phone number"), phone);
    await user.click(screen.getByRole("button", { name: "Find bookings" }));
    expect(await screen.findByText(futureBooking.houseName)).toBeInTheDocument();
    expect(screen.getByText(futureBooking.roomTypeName)).toBeInTheDocument();
    expect(screen.getByText("2", { selector: "dd" })).toBeInTheDocument();
    expect(screen.getByText(/2099/)).toBeInTheDocument();
    expect(screen.getByText(/2:00 pm IST/i)).toBeInTheDocument();
    expect(screen.getByText("Confirmed")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Cancel booking" }));
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(cancelBooking).toHaveBeenCalledWith(futureBooking.bookingId);
    expect(screen.queryByRole("button", { name: "Cancel booking" })).toBeNull();

    await act(async () => {
      rejectCancellation(new Error("Cancellation service is unavailable."));
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Cancellation service is unavailable.",
    );
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cancel booking" }),
    ).toBeInTheDocument();
  });

  it("shows why a past-check-in booking cannot be cancelled", async () => {
    const user = userEvent.setup();
    vi.mocked(getBookingsByPhone).mockResolvedValue([pastBooking]);
    render(<MyBookings />);

    await user.type(screen.getByLabelText("Phone number"), phone);
    await user.click(screen.getByRole("button", { name: "Find bookings" }));

    await waitFor(() =>
      expect(screen.getByText(pastBooking.houseName)).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole("button", { name: "Cancel booking" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText(/Cancellation unavailable: check-in at .* has passed\./),
    ).toBeInTheDocument();
    expect(cancelBooking).not.toHaveBeenCalled();
  });
});

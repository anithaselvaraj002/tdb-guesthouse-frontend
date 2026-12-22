import { beforeEach, describe, expect, it } from "vitest";
import {
  cancelBooking,
  createBooking,
  getBookingsByPhone,
  getGuestHouses,
  resetMockData,
} from "./mockApi";

describe("mock booking API", () => {
  beforeEach(() => {
    resetMockData();
    window.history.replaceState({}, "", "/");
  });

  it("decrements remaining inventory after booking two of eight rooms", async () => {
    const houses = await getGuestHouses();
    const house = houses[0];
    const night = house.nights[4];
    const room = night.rooms.find((candidate) => candidate.id === "standard");
    const details = {
      houseId: house.id,
      date: night.date,
      roomTypeId: "standard",
      name: "Devotee Name",
      phone: "9876543210",
      rooms: 2,
    };

    expect(room?.remaining).toBe(8);
    const confirmation = await createBooking(details, "duplicate-test-key");
    const reorderedDetails = {
      rooms: details.rooms,
      phone: details.phone,
      name: details.name,
      roomTypeId: details.roomTypeId,
      date: details.date,
      houseId: details.houseId,
    };
    const duplicate = await createBooking(
      reorderedDetails,
      "duplicate-test-key",
    );

    const refreshedHouses = await getGuestHouses();
    const refreshedRoom = refreshedHouses[0].nights[4].rooms.find(
      (candidate) => candidate.id === "standard",
    );
    expect(duplicate).toEqual(confirmation);
    expect(refreshedRoom?.remaining).toBe(6);
  });

  it("returns the original booking when retrying after its response was lost", async () => {
    const houses = await getGuestHouses();
    const house = houses[0];
    const night = house.nights[4];
    const details = {
      houseId: house.id,
      date: night.date,
      roomTypeId: "standard",
      name: "Devotee Name",
      phone: "9876543210",
      rooms: 2,
    };
    window.history.replaceState({}, "", "/?simulateBookingResponseLoss=1");

    await expect(
      createBooking(details, "lost-response-test-key"),
    ).rejects.toThrow(/response was lost/i);
    const retry = await createBooking(details, "lost-response-test-key");

    expect(retry).toMatchObject({
      name: details.name,
      rooms: details.rooms,
      roomType: "Standard Room",
    });
    const refreshedHouses = await getGuestHouses();
    const remaining = refreshedHouses[0].nights[4].rooms.find(
      (candidate) => candidate.id === "standard",
    )?.remaining;
    expect(remaining).toBe(6);
  });

  it("finds bookings by phone and restores inventory on cancellation", async () => {
    const houses = await getGuestHouses();
    const house = houses[0];
    const night = house.nights[4];
    const confirmation = await createBooking(
      {
        houseId: house.id,
        date: night.date,
        roomTypeId: "standard",
        name: "Devotee Name",
        phone: "9876543210",
        rooms: 2,
      },
      "booking-cancellation-test-key",
    );

    const found = await getBookingsByPhone("9876543210");
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      bookingId: confirmation.bookingId,
      houseName: house.name,
      date: night.date,
      roomTypeName: "Standard Room",
      rooms: 2,
      status: "confirmed",
    });

    const cancelled = await cancelBooking(confirmation.bookingId);
    expect(cancelled.status).toBe("cancelled");
    expect((await getBookingsByPhone("9876543210"))[0].status).toBe(
      "cancelled",
    );
    const refreshed = await getGuestHouses();
    expect(
      refreshed[0].nights[4].rooms.find((room) => room.id === "standard")
        ?.remaining,
    ).toBe(8);
  });

  it("leaves a booking confirmed when the cancellation API fails", async () => {
    const houses = await getGuestHouses();
    const night = houses[0].nights[4];
    const confirmation = await createBooking(
      {
        houseId: houses[0].id,
        date: night.date,
        roomTypeId: "standard",
        name: "Devotee Name",
        phone: "9876543210",
        rooms: 1,
      },
      "failed-cancellation-test-key",
    );
    window.history.replaceState({}, "", "/?simulateCancellationError=1");

    await expect(cancelBooking(confirmation.bookingId)).rejects.toThrow(
      /cancellation could not be completed/i,
    );
    expect((await getBookingsByPhone("9876543210"))[0].status).toBe(
      "confirmed",
    );
  });
});

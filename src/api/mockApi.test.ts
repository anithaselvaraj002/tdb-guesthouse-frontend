import { beforeEach, describe, expect, it } from "vitest";
import { createBooking, getGuestHouses, resetMockData } from "./mockApi";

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

    await expect(createBooking(details, "lost-response-test-key")).rejects.toThrow(
      /response was lost/i,
    );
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
});

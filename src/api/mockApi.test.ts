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

    expect(room?.remaining).toBe(8);
    await createBooking({
      houseId: house.id,
      date: night.date,
      roomTypeId: "standard",
      name: "Devotee Name",
      phone: "9876543210",
      rooms: 2,
    });

    const refreshedHouses = await getGuestHouses();
    const refreshedRoom = refreshedHouses[0].nights[4].rooms.find(
      (candidate) => candidate.id === "standard",
    );
    expect(refreshedRoom?.remaining).toBe(6);
  });
});

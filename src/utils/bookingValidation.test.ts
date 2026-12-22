import { describe, expect, it } from "vitest";
import { getBookingErrors } from "./bookingValidation";

const room = { remaining: 8, checkInTime: "14:00" };
const valid = {
  name: "Devotee Name",
  phone: "9876543210",
  rooms: "2",
  selectedRoom: room,
  selectedDate: "2099-01-01",
  now: new Date("2098-12-31T12:00:00"),
};

describe("getBookingErrors", () => {
  it("accepts a valid booking within the remaining room count", () => {
    expect(getBookingErrors(valid)).toEqual({});
  });

  it("rejects booking more rooms than remain", () => {
    expect(getBookingErrors({ ...valid, rooms: "9" }).rooms).toMatch(
      /Only 8 room/,
    );
  });

  it("rejects a fully booked room type", () => {
    expect(
      getBookingErrors({ ...valid, selectedRoom: { ...room, remaining: 0 } })
        .room,
    ).toMatch(/fully booked/i);
  });

  it("rejects a night whose check-in time has passed", () => {
    expect(
      getBookingErrors({
        ...valid,
        selectedDate: "2026-12-22",
        selectedRoom: room,
        now: new Date("2026-12-22T15:00:00"),
      }).room,
    ).toMatch(/passed/i);
  });

  it("validates name and mobile number", () => {
    const errors = getBookingErrors({ ...valid, name: " ", phone: "123" });
    expect(errors.name).toBeTruthy();
    expect(errors.phone).toBeTruthy();
  });
});

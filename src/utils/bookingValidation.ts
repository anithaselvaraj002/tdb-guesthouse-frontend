import type { BookingErrors, RoomType } from "../types";
import { isCheckInPassed } from "./date";
import { translate, type Language } from "./i18n";

interface BookingValidationInput {
  name: string;
  phone: string;
  rooms: string;
  selectedRoom?: Pick<RoomType, "remaining" | "checkInTime">;
  selectedDate: string;
  now?: Date;
}

export function getBookingErrors(
  {
    name,
    phone,
    rooms,
    selectedRoom,
    selectedDate,
    now = new Date(),
  }: BookingValidationInput,
  language: Language = "en",
): BookingErrors {
  const errors: BookingErrors = {};
  if (!name?.trim()) errors.name = translate(language, "enterName");
  if (!/^[6-9]\d{9}$/.test(phone || "")) {
    errors.phone = translate(language, "validPhone");
  }
  const quantity = Number(rooms);
  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.rooms = translate(language, "atLeastOneRoom");
  } else if (selectedRoom && quantity > selectedRoom.remaining) {
    errors.rooms = translate(language, "onlyRooms", {
      count: selectedRoom.remaining,
    });
  }
  if (!selectedRoom) {
    errors.room = translate(language, "selectRoomError");
  } else if (selectedRoom.remaining < 1) {
    errors.room = translate(language, "fullyBookedError");
  } else if (
    selectedDate &&
    isCheckInPassed(selectedDate, selectedRoom.checkInTime, now)
  ) {
    errors.room = translate(language, "checkInPassedError");
  }
  return errors;
}

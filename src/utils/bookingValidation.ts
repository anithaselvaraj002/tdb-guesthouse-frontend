import type { BookingErrors, RoomType } from "../types";

interface BookingValidationInput {
  name: string;
  phone: string;
  rooms: string;
  selectedRoom?: Pick<RoomType, "remaining" | "checkInTime">;
  selectedDate: string;
  now?: Date;
}

export function getBookingErrors({
  name,
  phone,
  rooms,
  selectedRoom,
  selectedDate,
  now = new Date(),
}: BookingValidationInput): BookingErrors {
  const errors: BookingErrors = {};
  if (!name?.trim()) errors.name = "Please enter the devotee name.";
  if (!/^[6-9]\d{9}$/.test(phone || "")) {
    errors.phone = "Enter a valid 10-digit Indian mobile number.";
  }
  const quantity = Number(rooms);
  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.rooms = "Book at least 1 room.";
  } else if (selectedRoom && quantity > selectedRoom.remaining) {
    errors.rooms = `Only ${selectedRoom.remaining} room(s) are available.`;
  }
  if (!selectedRoom) {
    errors.room = "Please select an available room type.";
  } else if (selectedRoom.remaining < 1) {
    errors.room = "This room type is fully booked.";
  } else if (
    selectedDate &&
    new Date(`${selectedDate}T${selectedRoom.checkInTime}:00`) <= now
  ) {
    errors.room = "The check-in time for this night has passed.";
  }
  return errors;
}

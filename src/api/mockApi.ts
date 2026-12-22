import type {
  BookingConfirmation,
  BookingDetails,
  BookingRecord,
  GuestHouse,
  RoomType,
} from "../types";
import { getTodayInIndia, isCheckInPassed } from "../utils/date";

const HOUSE_NAMES = [
  "Sree Padmanabha Guest House",
  "Sabarimala Pilgrim Centre",
  "Guruvayur Devaswom Guest House",
  "Vaikom Temple Guest House",
  "Ettumanoor Pilgrim Rest House",
  "Chottanikkara Guest House",
  "Ambalappuzha Guest House",
  "Koodalmanikyam Pilgrim Home",
  "Attukal Devotee Nivas",
  "Suchindram Guest House",
];

const ROOM_TYPES: Omit<RoomType, "remaining" | "checkInTime">[] = [
  { id: "standard", name: "Standard Room", capacity: 2, total: 8, rate: 650 },
  { id: "deluxe", name: "Deluxe Room", capacity: 3, total: 5, rate: 1100 },
  { id: "family", name: "Family Room", capacity: 4, total: 3, rate: 1600 },
];

function dateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
}

function makeSeed(): GuestHouse[] {
  const [year, month, day] = getTodayInIndia().split("-").map(Number);

  return HOUSE_NAMES.map((name, houseIndex) => ({
    id: `gh-${houseIndex + 1}`,
    name,
    location: [
      "Thiruvananthapuram",
      "Pathanamthitta",
      "Thrissur",
      "Kottayam",
      "Ernakulam",
    ][houseIndex % 5],
    nights: Array.from({ length: 7 }, (_, dayIndex) => {
      const date = new Date(Date.UTC(year, month - 1, day + dayIndex));
      return {
        date: dateKey(date),
        rooms: ROOM_TYPES.map((room, roomIndex) => {
          const fullyBooked =
            (houseIndex + dayIndex + roomIndex) % 6 === 0;
          const remaining = fullyBooked
            ? 0
            : Math.max(
                0,
                room.total - ((houseIndex * 2 + dayIndex + roomIndex) % 4),
              );
          const checkInTime =
            dayIndex === 0 && roomIndex === 1
              ? "00:01"
              : (houseIndex + dayIndex + roomIndex) % 5 === 0
                ? "10:00"
                : "14:00";

          return { ...room, remaining, checkInTime };
        }),
      };
    }),
  }));
}

let houses = makeSeed();
let bookings: BookingRecord[] = [];

interface StoredBooking {
  fingerprint: string;
  confirmation: BookingConfirmation;
  responseLost: boolean;
}

let bookingsByIdempotencyKey = new Map<string, StoredBooking>();

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function maybeFail(): void {
  if (new URLSearchParams(window.location.search).get("simulateError") === "1") {
    throw new Error("The mock service is unavailable. Please try again.");
  }
}

export async function getGuestHouses(): Promise<GuestHouse[]> {
  await wait(350);
  maybeFail();
  return houses.map((house) => ({
    ...house,
    nights: house.nights.map((night) => ({
      ...night,
      rooms: night.rooms.map((room) => ({ ...room })),
    })),
  }));
}

export async function getRoomAvailability(
  houseId: string,
  date: string,
): Promise<RoomType[]> {
  await wait(350);
  maybeFail();
  const night = houses
    .find((house) => house.id === houseId)
    ?.nights.find((item) => item.date === date);

  if (!night) {
    throw new Error("Room availability could not be found for this selection.");
  }

  return night.rooms.map((room) => ({ ...room }));
}

export async function getBookingsByPhone(
  phone: string,
): Promise<BookingRecord[]> {
  await wait(300);
  maybeFail();
  const normalizedPhone = phone.trim();
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    throw new Error("Enter a valid 10-digit Indian mobile number.");
  }

  return bookings
    .filter((booking) => booking.phone === normalizedPhone)
    .map((booking) => ({ ...booking }));
}

export async function createBooking(
  details: BookingDetails,
  idempotencyKey: string,
): Promise<BookingConfirmation> {
  await wait(300);

  const key = idempotencyKey.trim();
  if (!key) {
    throw new Error("An idempotency key is required to create a booking.");
  }
  const fingerprint = JSON.stringify([
    details.houseId,
    details.date,
    details.roomTypeId,
    details.name,
    details.phone,
    details.rooms,
  ]);
  const previous = bookingsByIdempotencyKey.get(key);
  if (previous) {
    if (previous.fingerprint !== fingerprint) {
      throw new Error("This idempotency key was already used for another booking.");
    }
    return { ...previous.confirmation };
  }

  maybeFail();
  const { houseId, date, roomTypeId, name, phone, rooms } = details;
  const house = houses.find((item) => item.id === houseId);
  const night = house?.nights.find((item) => item.date === date);
  const room = night?.rooms.find((item) => item.id === roomTypeId);
  if (!house || !night || !room) {
    throw new Error(
      "Selected room is no longer available. Refresh and try again.",
    );
  }
  if (isCheckInPassed(date, room.checkInTime)) {
    throw new Error("Check-in time for this night has already passed.");
  }
  if (rooms > room.remaining) {
    throw new Error(
      `Only ${room.remaining} room(s) remain. Please change the quantity.`,
    );
  }
  if (
    !name.trim() ||
    !/^[6-9]\d{9}$/.test(phone) ||
    !Number.isInteger(rooms) ||
    rooms < 1
  ) {
    throw new Error("Please provide valid booking details.");
  }

  room.remaining -= rooms;
  const confirmation = {
    bookingId: `TDB-${Date.now().toString().slice(-7)}`,
    name: name.trim(),
    rooms,
    roomType: room.name,
  };
  bookings.push({
    bookingId: confirmation.bookingId,
    houseId,
    houseName: house.name,
    date,
    roomTypeId,
    roomTypeName: room.name,
    checkInTime: room.checkInTime,
    phone,
    rooms,
    status: "confirmed",
  });

  const storedBooking = {
    fingerprint,
    confirmation,
    responseLost: false,
  };
  bookingsByIdempotencyKey.set(key, storedBooking);

  if (
    new URLSearchParams(window.location.search).get(
      "simulateBookingResponseLoss",
    ) === "1" &&
    !storedBooking.responseLost
  ) {
    storedBooking.responseLost = true;
    throw new Error(
      "The booking was accepted, but its response was lost. Retry safely.",
    );
  }

  return { ...confirmation };
}

export async function cancelBooking(bookingId: string): Promise<BookingRecord> {
  await wait(300);
  maybeFail();
  if (
    new URLSearchParams(window.location.search).get(
      "simulateCancellationError",
    ) === "1"
  ) {
    throw new Error("The cancellation could not be completed. Please retry.");
  }

  const booking = bookings.find((item) => item.bookingId === bookingId);
  if (!booking) {
    throw new Error("Booking not found. Refresh the list and retry.");
  }
  if (booking.status === "cancelled") return { ...booking };
  if (isCheckInPassed(booking.date, booking.checkInTime)) {
    throw new Error("This booking can no longer be cancelled because check-in has passed.");
  }

  const room = houses
    .find((house) => house.id === booking.houseId)
    ?.nights.find((night) => night.date === booking.date)
    ?.rooms.find((item) => item.id === booking.roomTypeId);
  if (!room) {
    throw new Error("Room inventory could not be updated for this booking.");
  }

  room.remaining = Math.min(room.total, room.remaining + booking.rooms);
  booking.status = "cancelled";
  return { ...booking };
}

export function resetMockData(): void {
  houses = makeSeed();
  bookings = [];
  bookingsByIdempotencyKey = new Map();
}

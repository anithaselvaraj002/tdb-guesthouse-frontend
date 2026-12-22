export interface RoomType {
  id: string;
  name: string;
  capacity: number;
  total: number;
  rate: number;
  remaining: number;
  checkInTime: string;
}

export interface NightAvailability {
  date: string;
  rooms: RoomType[];
}

export interface GuestHouse {
  id: string;
  name: string;
  location: string;
  nights: NightAvailability[];
}

export interface BookingDetails {
  houseId: string;
  date: string;
  roomTypeId: string;
  name: string;
  phone: string;
  rooms: number;
}

export interface BookingConfirmation {
  bookingId: string;
  name: string;
  rooms: number;
  roomType: string;
}

export type BookingStatus = "confirmed" | "cancelled";

export interface BookingRecord {
  bookingId: string;
  houseId: string;
  houseName: string;
  date: string;
  roomTypeId: string;
  roomTypeName: string;
  checkInTime: string;
  phone: string;
  rooms: number;
  status: BookingStatus;
}

export interface BookingFormValues {
  name: string;
  phone: string;
  rooms: string;
}

export type BookingErrors = Partial<
  Record<keyof BookingFormValues | "room", string>
>;

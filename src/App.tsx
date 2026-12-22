import { useEffect, useState, type FormEvent } from "react";
import { createBooking, getGuestHouses } from "./api/mockApi";
import AppHeader from "./components/AppHeader";
import BookingForm from "./components/BookingForm";
import GuestHouseFilters from "./components/GuestHouseFilters";
import RoomAvailability from "./components/RoomAvailability";
import type {
  BookingErrors,
  BookingFormValues,
  GuestHouse,
} from "./types";
import { getBookingErrors } from "./utils/bookingValidation";
import { isCheckInPassed } from "./utils/date";

const initialForm: BookingFormValues = { name: "", phone: "", rooms: "1" };

export default function App() {
  const [houses, setHouses] = useState<GuestHouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [houseId, setHouseId] = useState("");
  const [date, setDate] = useState("");
  const [roomTypeId, setRoomTypeId] = useState("");
  const [form, setForm] = useState<BookingFormValues>(initialForm);
  const [formErrors, setFormErrors] = useState<BookingErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [bookingError, setBookingError] = useState("");

  async function loadHouses() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getGuestHouses();
      setHouses(data);
      setHouseId((current) => current || data[0]?.id || "");
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? error.message
          : "Unable to load guest houses.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadHouses();
  }, []);

  const selectedHouse = houses.find((house) => house.id === houseId);
  const selectedNight = selectedHouse?.nights.find(
    (night) => night.date === date,
  );
  const selectedRoom = selectedNight?.rooms.find(
    (room) => room.id === roomTypeId,
  );

  useEffect(() => {
    if (selectedHouse && !date) {
      setDate(selectedHouse.nights[0]?.date || "");
    }
  }, [selectedHouse, date]);

  useEffect(() => {
    setRoomTypeId("");
    setFormErrors({});
    setNotice("");
    setBookingError("");
  }, [houseId, date]);

  function updateForm(field: keyof BookingFormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectRoom(roomId: string) {
    setRoomTypeId(roomId);
    setFormErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setBookingError("");
    const errors = getBookingErrors({
      ...form,
      selectedRoom,
      selectedDate: date,
    });
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    setSubmitting(true);
    try {
      const result = await createBooking({
        houseId,
        date,
        roomTypeId,
        name: form.name,
        phone: form.phone,
        rooms: Number(form.rooms),
      });
      setNotice(
        `Booking confirmed! Reference ${result.bookingId}. ${result.rooms} ${result.roomType} room(s) reserved for ${result.name}.`,
      );
      setHouses(await getGuestHouses());
      setForm({ ...initialForm });
      setRoomTypeId("");
      setFormErrors({});
    } catch (error) {
      setBookingError(
        error instanceof Error ? error.message : "Booking failed. Please retry.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  const roomSummary = selectedNight?.rooms ?? [];

  return (
    <div className="min-h-screen bg-stone-50">
      <AppHeader />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-7">
          <h2 className="text-2xl font-bold text-slate-900">Find your stay</h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose a guest house and night to view live mock availability and
            reserve rooms.
          </p>
        </div>
        {loading ? (
          <div
            role="status"
            className="rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm"
          >
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
            <p className="font-medium">
              Loading guest houses and room availability…
            </p>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
          >
            <p className="font-semibold">We couldn't load guest houses</p>
            <p className="mt-1 text-sm">{loadError}</p>
            <button
              onClick={() => void loadHouses()}
              className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : houses.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
            No guest houses are available at the moment.
          </div>
        ) : (
          <>
            <GuestHouseFilters
              houses={houses}
              houseId={houseId}
              date={date}
              onHouseChange={setHouseId}
              onDateChange={setDate}
            />
            <RoomAvailability
              houseName={selectedHouse?.name ?? ""}
              date={date}
              rooms={roomSummary}
              selectedRoomId={roomTypeId}
              onSelect={selectRoom}
              onSelectionChange={() => {
                setBookingError("");
                setFormErrors({});
              }}
            />
            <BookingForm
              date={date}
              selectedRoom={selectedRoom}
              values={form}
              errors={formErrors}
              notice={notice}
              bookingError={bookingError}
              submitting={submitting}
              onChange={updateForm}
              onSubmit={handleSubmit}
            />
          </>
        )}
        <p className="mt-8 text-center text-xs text-slate-400">
          Demo application · Availability and bookings are stored in mock
          in-memory data.
        </p>
      </main>
    </div>
  );
}

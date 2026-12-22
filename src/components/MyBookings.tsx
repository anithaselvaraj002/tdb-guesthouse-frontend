import { useRef, useState, type FormEvent } from "react";
import { cancelBooking, getBookingsByPhone } from "../api/mockApi";
import type { BookingRecord } from "../types";
import {
  formatDate,
  formatTimeInIndia,
  isCheckInPassed,
} from "../utils/date";

interface MyBookingsProps {
  onBookingCancelled?: () => void;
}

export default function MyBookings({
  onBookingCancelled,
}: MyBookingsProps) {
  const [phone, setPhone] = useState("");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [searched, setSearched] = useState(false);
  const [searching, setSearching] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [cancellationError, setCancellationError] = useState("");
  const cancellationInFlight = useRef(new Set<string>());
  const searchRequestId = useRef(0);

  async function searchBookings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (cancellationInFlight.current.size > 0) return;

    const requestId = ++searchRequestId.current;
    setSearching(false);
    setSearchError("");
    setCancellationError("");
    setBookings([]);
    setSearched(true);

    const normalizedPhone = phone.trim();
    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setSearchError("Enter a valid 10-digit Indian mobile number.");
      return;
    }

    setSearching(true);
    try {
      const results = await getBookingsByPhone(normalizedPhone);
      if (requestId === searchRequestId.current) {
        setBookings(results);
      }
    } catch (error) {
      if (requestId === searchRequestId.current) {
        setSearchError(
          error instanceof Error ? error.message : "Unable to find bookings.",
        );
      }
    } finally {
      if (requestId === searchRequestId.current) setSearching(false);
    }
  }

  async function handleCancel(booking: BookingRecord) {
    if (
      booking.status !== "confirmed" ||
      cancellationInFlight.current.has(booking.bookingId)
    ) {
      return;
    }
    if (isCheckInPassed(booking.date, booking.checkInTime)) {
      setCancellationError(
        `This booking cannot be cancelled because check-in at ${formatTimeInIndia(booking.date, booking.checkInTime)} has passed.`,
      );
      return;
    }
    if (!window.confirm(`Cancel booking ${booking.bookingId}?`)) return;

    cancellationInFlight.current.add(booking.bookingId);
    setCancelling(true);
    const searchRequestIdAtCancellation = searchRequestId.current;
    setCancellationError("");
    setBookings((current) =>
      current.map((item) =>
        item.bookingId === booking.bookingId
          ? { ...item, status: "cancelled" }
          : item,
      ),
    );

    try {
      const cancelled = await cancelBooking(booking.bookingId);
      if (searchRequestIdAtCancellation === searchRequestId.current) {
        setBookings((current) =>
          current.map((item) =>
            item.bookingId === booking.bookingId ? cancelled : item,
          ),
        );
      }
      onBookingCancelled?.();
    } catch (error) {
      if (searchRequestIdAtCancellation === searchRequestId.current) {
        setBookings((current) =>
          current.map((item) =>
            item.bookingId === booking.bookingId ? booking : item,
          ),
        );
        setCancellationError(
          error instanceof Error ? error.message : "Unable to cancel booking.",
        );
      }
    } finally {
      cancellationInFlight.current.delete(booking.bookingId);
      setCancelling(cancellationInFlight.current.size > 0);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-slate-900">My bookings</h2>
        <p className="mt-1 text-sm text-slate-500">
          Enter the phone number used for your booking to find your reservations.
        </p>
      </div>
      <form
        onSubmit={searchBookings}
        noValidate
        className="flex flex-col gap-3 sm:flex-row"
      >
        <label className="flex-1 text-sm font-semibold text-slate-700">
          Phone number
          <input
            value={phone}
            onChange={(event) =>
              setPhone(event.target.value.replace(/\D/g, "").slice(0, 10))
            }
            inputMode="numeric"
            autoComplete="tel"
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
        </label>
        <button
          type="submit"
          disabled={searching || cancelling}
          className="self-end rounded-lg bg-temple-800 px-5 py-3 font-semibold text-white hover:bg-temple-900 disabled:cursor-not-allowed disabled:bg-stone-300"
        >
          {searching ? "Searching…" : "Find bookings"}
        </button>
      </form>

      {searchError && (
        <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">
          {searchError}
        </p>
      )}
      {cancellationError && (
        <p
          role="alert"
          className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
        >
          {cancellationError}
        </p>
      )}
      {searching && (
        <p role="status" className="mt-4 text-sm text-slate-600">
          Loading bookings…
        </p>
      )}
      {searched && !searching && !searchError && bookings.length === 0 && (
        <p className="mt-4 rounded-lg bg-stone-50 p-4 text-sm text-slate-600">
          No bookings found for this phone number.
        </p>
      )}

      {bookings.length > 0 && (
        <ul className="mt-5 space-y-3">
          {bookings.map((booking) => {
            const checkInPassed = isCheckInPassed(
              booking.date,
              booking.checkInTime,
            );
            const confirmed = booking.status === "confirmed";

            return (
              <li
                key={booking.bookingId}
                className="rounded-xl border border-stone-200 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-slate-900">
                      {booking.houseName}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Booking {booking.bookingId}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${confirmed ? "bg-green-100 text-green-800" : "bg-stone-100 text-stone-700"}`}
                  >
                    {confirmed ? "Confirmed" : "Cancelled"}
                  </span>
                </div>
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Night</dt>
                    <dd className="font-medium text-slate-800">
                      {formatDate(booking.date)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Room type</dt>
                    <dd className="font-medium text-slate-800">
                      {booking.roomTypeName}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Rooms</dt>
                    <dd className="font-medium text-slate-800">
                      {booking.rooms}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Check-in time</dt>
                    <dd className="font-medium text-slate-800">
                      {formatTimeInIndia(booking.date, booking.checkInTime)}
                    </dd>
                  </div>
                </dl>
                {confirmed &&
                  (checkInPassed ? (
                    <p className="mt-4 text-sm text-red-700">
                      Cancellation unavailable: check-in at{" "}
                      {formatTimeInIndia(booking.date, booking.checkInTime)} has
                      passed.
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleCancel(booking)}
                      className="mt-4 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
                    >
                      Cancel booking
                    </button>
                  ))}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

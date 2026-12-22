import type { FormEvent } from "react";
import type {
  BookingErrors,
  BookingFormValues,
  RoomType,
} from "../types";
import { isCheckInPassed } from "../utils/date";

interface BookingFormProps {
  date: string;
  selectedRoom?: RoomType;
  values: BookingFormValues;
  errors: BookingErrors;
  notice: string;
  bookingError: string;
  submitting: boolean;
  onChange: (field: keyof BookingFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export default function BookingForm({
  date,
  selectedRoom,
  values,
  errors,
  notice,
  bookingError,
  submitting,
  onChange,
  onSubmit,
}: BookingFormProps) {
  const cannotBook =
    !selectedRoom ||
    selectedRoom.remaining < 1 ||
    isCheckInPassed(date, selectedRoom.checkInTime);

  return (
    <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h3 className="text-lg font-bold text-slate-900">Devotee details</h3>
        <p className="text-sm text-slate-500">
          Select an available room type above to continue.
        </p>
      </div>
      {notice && (
        <div
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800"
        >
          {notice}
        </div>
      )}
      {bookingError && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {bookingError}
        </div>
      )}
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid gap-4 sm:grid-cols-2"
      >
        <label className="text-sm font-semibold text-slate-700">
          Devotee name
          <input
            value={values.name}
            onChange={(event) => onChange("name", event.target.value)}
            autoComplete="name"
            placeholder="Enter full name"
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
          {errors.name && (
            <span className="mt-1 block text-xs text-red-700">
              {errors.name}
            </span>
          )}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Phone number
          <input
            value={values.phone}
            onChange={(event) =>
              onChange("phone", event.target.value.replace(/\D/g, "").slice(0, 10))
            }
            inputMode="numeric"
            autoComplete="tel"
            placeholder="10-digit mobile number"
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
          {errors.phone && (
            <span className="mt-1 block text-xs text-red-700">
              {errors.phone}
            </span>
          )}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Number of rooms
          <input
            type="number"
            min="1"
            max={selectedRoom?.remaining || 1}
            value={values.rooms}
            onChange={(event) => onChange("rooms", event.target.value)}
            disabled={cannotBook}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-stone-100"
          />
          {selectedRoom && (
            <span className="mt-1 block text-xs font-normal text-slate-500">
              Maximum available: {selectedRoom.remaining}
            </span>
          )}
          {errors.rooms && (
            <span className="mt-1 block text-xs text-red-700">
              {errors.rooms}
            </span>
          )}
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting || cannotBook}
            className="w-full rounded-lg bg-temple-800 px-5 py-3 font-semibold text-white shadow-sm hover:bg-temple-900 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {submitting ? "Confirming booking…" : "Book rooms"}
          </button>
        </div>
        {errors.room && (
          <p className="text-sm text-red-700 sm:col-span-2">{errors.room}</p>
        )}
      </form>
    </section>
  );
}

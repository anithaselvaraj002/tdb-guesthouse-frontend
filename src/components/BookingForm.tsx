import { useEffect, useRef, type FormEvent } from "react";
import type {
  BookingErrors,
  BookingFormValues,
  RoomType,
} from "../types";
import { isCheckInPassed } from "../utils/date";
import { translate, type Language } from "../utils/i18n";

interface BookingFormProps {
  date: string;
  language: Language;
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
  language,
  selectedRoom,
  values,
  errors,
  notice,
  bookingError,
  submitting,
  onChange,
  onSubmit,
}: BookingFormProps) {
  const noticeRef = useRef<HTMLDivElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const roomsInputRef = useRef<HTMLInputElement>(null);
  const roomErrorRef = useRef<HTMLParagraphElement>(null);
  const cannotBook =
    !selectedRoom ||
    selectedRoom.remaining < 1 ||
    isCheckInPassed(date, selectedRoom.checkInTime);

  useEffect(() => {
    if (notice) noticeRef.current?.focus();
  }, [notice]);

  useEffect(() => {
    if (errors.name) nameInputRef.current?.focus();
    else if (errors.phone) phoneInputRef.current?.focus();
    else if (errors.rooms) roomsInputRef.current?.focus();
    else if (errors.room) roomErrorRef.current?.focus();
  }, [errors]);

  return (
    <section className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <h3 className="text-lg font-bold text-slate-900">
          {translate(language, "devoteeDetails")}
        </h3>
        <p className="text-sm text-slate-500">
          {translate(language, "selectRoomToContinue")}
        </p>
      </div>
      {notice && (
        <div
          ref={noticeRef}
          role="status"
          aria-live="polite"
          tabIndex={-1}
          className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm font-medium text-green-800"
        >
          {notice}
        </div>
      )}
      {bookingError && (
        <div
          role="alert"
          aria-live="assertive"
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
          {translate(language, "devoteeName")}
          <input
            id="devotee-name"
            ref={nameInputRef}
            required
            value={values.name}
            onChange={(event) => onChange("name", event.target.value)}
            autoComplete="name"
            placeholder={translate(language, "enterFullName")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "devotee-name-error" : undefined}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
          {errors.name && (
            <span
              id="devotee-name-error"
              aria-live="polite"
              className="mt-1 block text-xs text-red-700"
            >
              {errors.name}
            </span>
          )}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          {translate(language, "phoneNumber")}
          <input
            id="devotee-phone"
            ref={phoneInputRef}
            required
            value={values.phone}
            onChange={(event) =>
              onChange("phone", event.target.value.replace(/\D/g, "").slice(0, 10))
            }
            inputMode="numeric"
            autoComplete="tel"
            placeholder={translate(language, "mobilePlaceholder")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "devotee-phone-error" : undefined}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
          />
          {errors.phone && (
            <span
              id="devotee-phone-error"
              aria-live="polite"
              className="mt-1 block text-xs text-red-700"
            >
              {errors.phone}
            </span>
          )}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          {translate(language, "numberOfRooms")}
          <input
            id="room-quantity"
            ref={roomsInputRef}
            type="number"
            required
            min="1"
            max={selectedRoom?.remaining || 1}
            value={values.rooms}
            onChange={(event) => onChange("rooms", event.target.value)}
            disabled={cannotBook}
            aria-invalid={Boolean(errors.rooms)}
            aria-describedby={errors.rooms ? "room-quantity-error" : undefined}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100 disabled:bg-stone-100"
          />
          {selectedRoom && (
            <span className="mt-1 block text-xs font-normal text-slate-500">
              {translate(language, "maxAvailable", {
                count: selectedRoom.remaining,
              })}
            </span>
          )}
          {errors.rooms && (
            <span
              id="room-quantity-error"
              aria-live="polite"
              className="mt-1 block text-xs text-red-700"
            >
              {errors.rooms}
            </span>
          )}
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={submitting || cannotBook}
            className="w-full rounded-lg bg-temple-800 px-5 py-3 font-semibold text-white shadow-sm hover:bg-temple-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            {submitting
              ? translate(language, "confirmingBooking")
              : translate(language, "bookRooms")}
          </button>
        </div>
        {errors.room && (
          <p
            ref={roomErrorRef}
            role="alert"
            tabIndex={-1}
            className="text-sm text-red-700 sm:col-span-2"
          >
            {errors.room}
          </p>
        )}
      </form>
    </section>
  );
}

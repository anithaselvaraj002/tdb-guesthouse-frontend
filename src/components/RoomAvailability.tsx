import type { RoomType } from "../types";
import {
  formatDate,
  formatTimeInIndia,
  isCheckInPassed,
} from "../utils/date";
import { translate, type Language } from "../utils/i18n";

interface RoomAvailabilityProps {
  houseName: string;
  date: string;
  language: Language;
  rooms: RoomType[];
  loading: boolean;
  error: string;
  selectedRoomId: string;
  onSelect: (roomId: string) => void;
  onSelectionChange: () => void;
}

export default function RoomAvailability({
  houseName,
  date,
  language,
  rooms,
  loading,
  error,
  selectedRoomId,
  onSelect,
  onSelectionChange,
}: RoomAvailabilityProps) {
  return (
    <section className="mt-7">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {translate(language, "roomAvailability")}
          </h3>
          <p className="text-sm text-slate-500">
            {houseName} · {date ? formatDate(date, language) : ""}
          </p>
        </div>
        <div className="text-xs text-slate-500">
          {translate(language, "availabilityForNight")}
        </div>
      </div>
      {loading ? (
        <p
          role="status"
          className="rounded-xl bg-white p-6 text-center text-slate-500"
        >
          {translate(language, "loadingRooms")}
        </p>
      ) : error ? (
        <p
          role="alert"
          className="rounded-xl bg-red-50 p-6 text-center text-red-800"
        >
          {error || translate(language, "roomAvailabilityError")}
        </p>
      ) : rooms.length === 0 ? (
        <p className="rounded-xl bg-white p-6 text-center text-slate-500">
          {translate(language, "noRoomInfo")}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {rooms.map((room) => {
            const passed = isCheckInPassed(date, room.checkInTime);
            const disabled = room.remaining === 0 || passed;
            const selected = selectedRoomId === room.id;

            return (
              <button
                type="button"
                key={room.id}
                disabled={disabled}
                aria-pressed={selected}
                onClick={() => {
                  onSelect(room.id);
                  onSelectionChange();
                }}
                className={`rounded-2xl border bg-white p-5 text-left shadow-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 ${selected ? "border-green-700 ring-2 ring-green-100" : "border-stone-200 hover:border-green-400"} ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="font-bold text-slate-900">{room.name}</h4>
                  {selected && (
                    <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-bold text-green-800">
                      {translate(language, "selected")}
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  {translate(language, "capacity", {
                    capacity: room.capacity,
                  })}
                </p>
                <p className="mt-4 text-2xl font-bold text-slate-900">
                  ₹{room.rate.toLocaleString("en-IN")}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    {translate(language, "perNight")}
                  </span>
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-sm">
                  <span className="text-slate-500">
                    {translate(language, "checkIn")}
                  </span>
                  <span className="font-semibold">
                    {formatTimeInIndia(date, room.checkInTime, language)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span className="text-slate-500">
                    {translate(language, "remainingRooms")}
                  </span>
                  <span
                    className={`font-bold ${room.remaining ? "text-green-700" : "text-red-700"}`}
                  >
                    {room.remaining}
                  </span>
                </div>
                <p
                  className={`mt-3 text-xs font-semibold ${passed || !room.remaining ? "text-red-700" : "text-green-700"}`}
                >
                  {passed
                    ? translate(language, "checkInPassed")
                    : !room.remaining
                      ? translate(language, "fullyBooked")
                      : translate(language, "availableToBook")}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

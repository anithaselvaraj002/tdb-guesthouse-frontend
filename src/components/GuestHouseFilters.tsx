import type { GuestHouse } from "../types";
import { formatDate } from "../utils/date";
import { translate, type Language } from "../utils/i18n";

interface GuestHouseFiltersProps {
  houses: GuestHouse[];
  houseId: string;
  date: string;
  language: Language;
  onHouseChange: (houseId: string) => void;
  onDateChange: (date: string) => void;
}

export default function GuestHouseFilters({
  houses,
  houseId,
  date,
  language,
  onHouseChange,
  onDateChange,
}: GuestHouseFiltersProps) {
  const selectedHouse = houses.find((house) => house.id === houseId);

  return (
    <section className="grid gap-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:grid-cols-2">
      <label className="block text-sm font-semibold text-slate-700">
        {translate(language, "guestHouse")}
        <select
          value={houseId}
          onChange={(event) => onHouseChange(event.target.value)}
          className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
        >
          {houses.map((house) => (
            <option key={house.id} value={house.id}>
              {house.name} — {house.location}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-semibold text-slate-700">
        {translate(language, "selectNight")}
        <select
          value={date}
          onChange={(event) => onDateChange(event.target.value)}
          className="mt-2 w-full rounded-lg border border-stone-300 bg-white px-3 py-3 font-normal outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
        >
          {(selectedHouse?.nights ?? []).map((night) => (
            <option key={night.date} value={night.date}>
              {formatDate(night.date, language)}
            </option>
          ))}
        </select>
      </label>
    </section>
  );
}

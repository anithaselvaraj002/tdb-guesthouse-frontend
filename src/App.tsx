import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  createBooking,
  getGuestHouses,
  getRoomAvailability,
} from "./api/mockApi";
import AppHeader from "./components/AppHeader";
import BookingForm from "./components/BookingForm";
import GuestHouseFilters from "./components/GuestHouseFilters";
import MyBookings from "./components/MyBookings";
import RoomAvailability from "./components/RoomAvailability";
import type {
  BookingErrors,
  BookingFormValues,
  GuestHouse,
  RoomType,
} from "./types";
import { getBookingErrors } from "./utils/bookingValidation";
import {
  getBookingErrorMessage,
  getSavedLanguage,
  languageStorageKey,
  translate,
  type Language,
} from "./utils/i18n";

const initialForm: BookingFormValues = { name: "", phone: "", rooms: "1" };

function createIdempotencyKey(): string {
  const cryptoApi = globalThis.crypto;
  if (typeof cryptoApi?.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  return `booking-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2)}-${Math.random().toString(36).slice(2)}`;
}

interface Selection {
  houseId: string;
  date: string;
}

interface AvailabilityState extends Selection {
  status: "loading" | "loaded" | "error";
  rooms?: RoomType[];
  error?: string;
}

function readSelectionFromUrl(): Selection {
  const params = new URLSearchParams(window.location.search);
  return {
    houseId: params.get("houseId") ?? "",
    date: params.get("night") ?? "",
  };
}

function writeSelectionToUrl(selection: Selection, replace = false) {
  const url = new URL(window.location.href);
  if (selection.houseId) {
    url.searchParams.set("houseId", selection.houseId);
  } else {
    url.searchParams.delete("houseId");
  }
  if (selection.date) {
    url.searchParams.set("night", selection.date);
  } else {
    url.searchParams.delete("night");
  }

  if (replace) {
    window.history.replaceState(window.history.state, "", url);
  } else {
    window.history.pushState(window.history.state, "", url);
  }
}

export default function App() {
  const [language, setLanguage] = useState<Language>(getSavedLanguage);
  const languageRef = useRef(language);
  const [houses, setHouses] = useState<GuestHouse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selection, setSelection] = useState<Selection>(readSelectionFromUrl);
  const { houseId, date } = selection;
  const [availability, setAvailability] = useState<AvailabilityState | null>(
    null,
  );
  const [availabilityRefresh, setAvailabilityRefresh] = useState(0);
  const [roomTypeId, setRoomTypeId] = useState("");
  const [form, setForm] = useState<BookingFormValues>(initialForm);
  const [formErrors, setFormErrors] = useState<BookingErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [bookingError, setBookingError] = useState("");
  const submittingRef = useRef(false);
  const bookingAttemptRef = useRef<{
    fingerprint: string;
    idempotencyKey: string;
  } | null>(null);

  async function loadHouses() {
    setLoading(true);
    setLoadError("");
    try {
      const data = await getGuestHouses();
      setHouses(data);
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

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  function changeLanguage(nextLanguage: Language) {
    languageRef.current = nextLanguage;
    setLanguage(nextLanguage);
    window.localStorage.setItem(languageStorageKey, nextLanguage);
    setFormErrors({});
    setNotice("");
    setBookingError("");
  }

  useEffect(() => {
    function handlePopState() {
      setAvailability(null);
      setSelection(readSelectionFromUrl());
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const selectedHouse = houses.find((house) => house.id === houseId);
  const selectedNight = selectedHouse?.nights.find(
    (night) => night.date === date,
  );
  const currentAvailability =
    availability?.houseId === houseId && availability.date === date
      ? availability
      : null;
  const selectedRoom =
    currentAvailability?.status === "loaded"
      ? currentAvailability.rooms?.find((room) => room.id === roomTypeId)
      : undefined;

  useEffect(() => {
    if (!houses.length) return;

    const house =
      houses.find((candidate) => candidate.id === houseId) ?? houses[0];
    const night =
      house.nights.find((candidate) => candidate.date === date) ??
      house.nights[0];
    const normalized = {
      houseId: house.id,
      date: night?.date ?? "",
    };

    if (normalized.houseId !== houseId || normalized.date !== date) {
      setAvailability(null);
      setSelection(normalized);
      writeSelectionToUrl(normalized, true);
    }
  }, [houses, houseId, date]);

  useEffect(() => {
    if (!selectedHouse || !selectedNight) return;

    let active = true;
    setAvailability({ houseId, date, status: "loading" });

    void getRoomAvailability(houseId, date).then(
      (rooms) => {
        if (active) {
          setAvailability({ houseId, date, status: "loaded", rooms });
        }
      },
      (error: unknown) => {
        if (active) {
          setAvailability({
            houseId,
            date,
            status: "error",
            error:
              error instanceof Error
                ? error.message
                : "Unable to load room availability.",
          });
        }
      },
    );

    return () => {
      active = false;
    };
  }, [houseId, date, houses, availabilityRefresh]);

  useEffect(() => {
    setRoomTypeId("");
    setFormErrors({});
    setNotice("");
    setBookingError("");
  }, [houseId, date]);

  function updateSelection(next: Selection) {
    if (next.houseId === houseId && next.date === date) return;
    writeSelectionToUrl(next);
    setAvailability(null);
    setSelection(next);
  }

  function selectHouse(nextHouseId: string) {
    const house = houses.find((candidate) => candidate.id === nextHouseId);
    if (!house) return;
    updateSelection({ houseId: house.id, date: house.nights[0]?.date ?? "" });
  }

  function updateForm(field: keyof BookingFormValues, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function selectRoom(roomId: string) {
    setRoomTypeId(roomId);
    setFormErrors({});
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;

    setNotice("");
    setBookingError("");
    const errors = getBookingErrors(
      {
        ...form,
        selectedRoom,
        selectedDate: date,
      },
      language,
    );
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    const bookingDetails = {
      houseId,
      date,
      roomTypeId,
      name: form.name,
      phone: form.phone,
      rooms: Number(form.rooms),
    };
    const fingerprint = JSON.stringify([
      bookingDetails.houseId,
      bookingDetails.date,
      bookingDetails.roomTypeId,
      bookingDetails.name,
      bookingDetails.phone,
      bookingDetails.rooms,
    ]);

    submittingRef.current = true;
    setSubmitting(true);
    try {
      let bookingAttempt = bookingAttemptRef.current;
      if (bookingAttempt?.fingerprint !== fingerprint) {
        bookingAttempt = {
          fingerprint,
          idempotencyKey: createIdempotencyKey(),
        };
        bookingAttemptRef.current = bookingAttempt;
      }

      const result = await createBooking(
        bookingDetails,
        bookingAttempt.idempotencyKey,
      );
      setNotice(
        translate(languageRef.current, "bookingSuccess", {
          reference: result.bookingId,
          rooms: result.rooms,
          roomType: result.roomType,
          name: result.name,
        }),
      );
      setHouses(await getGuestHouses());
      setForm({ ...initialForm });
      setRoomTypeId("");
      setFormErrors({});
      bookingAttemptRef.current = null;
    } catch (error) {
      setBookingError(getBookingErrorMessage(error, languageRef.current));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const roomSummary =
    currentAvailability?.status === "loaded"
      ? currentAvailability.rooms ?? []
      : [];

  return (
    <div className="min-h-screen bg-stone-50">
      <AppHeader language={language} onLanguageChange={changeLanguage} />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-7">
          <h2 className="text-2xl font-bold text-slate-900">
            {translate(language, "findStay")}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {translate(language, "findStayDescription")}
          </p>
        </div>
        {loading ? (
          <div
            role="status"
            className="rounded-2xl border border-stone-200 bg-white p-10 text-center shadow-sm"
          >
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
            <p className="font-medium">
              {translate(language, "loadingGuestHouses")}
            </p>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800"
          >
            <p className="font-semibold">
              {translate(language, "loadErrorTitle")}
            </p>
            <p className="mt-1 text-sm">
              {language === "en"
                ? loadError
                : translate(language, "loadError")}
            </p>
            <button
              onClick={() => void loadHouses()}
              className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              {translate(language, "retry")}
            </button>
          </div>
        ) : houses.length === 0 ? (
          <div className="rounded-xl border border-stone-200 bg-white p-8 text-center">
            {translate(language, "noGuestHouses")}
          </div>
        ) : (
          <>
            <GuestHouseFilters
              houses={houses}
              houseId={houseId}
              date={date}
              language={language}
              onHouseChange={selectHouse}
              onDateChange={(nextDate) =>
                updateSelection({ houseId, date: nextDate })
              }
            />
            <RoomAvailability
              houseName={selectedHouse?.name ?? ""}
              date={date}
              language={language}
              rooms={roomSummary}
              loading={
                !currentAvailability ||
                currentAvailability.status === "loading"
              }
              error={
                currentAvailability?.status === "error"
                  ? translate(language, "roomAvailabilityError")
                  : ""
              }
              selectedRoomId={roomTypeId}
              onSelect={selectRoom}
              onSelectionChange={() => {
                setBookingError("");
                setFormErrors({});
              }}
            />
            <BookingForm
              date={date}
              language={language}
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
        <MyBookings
          onBookingCancelled={() =>
            setAvailabilityRefresh((current) => current + 1)
          }
        />
        <p className="mt-8 text-center text-xs text-slate-400">
          {translate(language, "demoFooter")}
        </p>
      </main>
    </div>
  );
}

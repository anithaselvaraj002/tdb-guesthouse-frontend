export type Language = "en" | "ml";

export const languageStorageKey = "tdb-language";

const english = {
  appTitle: "Devotee Guest House Booking",
  language: "Language",
  english: "English",
  malayalam: "മലയാളം",
  findStay: "Find your stay",
  findStayDescription:
    "Choose a guest house and night to view live mock availability and reserve rooms.",
  loadingGuestHouses: "Loading guest houses and room availability…",
  loadErrorTitle: "We couldn't load guest houses",
  loadError: "Unable to load guest houses. Please try again.",
  retry: "Try again",
  noGuestHouses: "No guest houses are available at the moment.",
  demoFooter:
    "Demo application · Availability and bookings are stored in mock in-memory data.",
  guestHouse: "Guest house",
  selectNight: "Select night",
  roomAvailability: "Room availability",
  availabilityForNight: "Availability is for the selected night",
  loadingRooms: "Loading room availability…",
  roomAvailabilityError: "Unable to load room availability. Please try again.",
  noRoomInfo: "No room information found for this night.",
  selected: "Selected",
  capacity: "Up to {capacity} guests",
  perNight: "/ night",
  checkIn: "Check-in",
  remainingRooms: "Remaining rooms",
  checkInPassed: "Check-in time has passed",
  fullyBooked: "Fully booked",
  availableToBook: "Available to book",
  devoteeDetails: "Devotee details",
  selectRoomToContinue: "Select an available room type above to continue.",
  devoteeName: "Devotee name",
  enterFullName: "Enter full name",
  phoneNumber: "Phone number",
  mobilePlaceholder: "10-digit mobile number",
  numberOfRooms: "Number of rooms",
  maxAvailable: "Maximum available: {count}",
  bookRooms: "Book rooms",
  confirmingBooking: "Confirming booking…",
  bookingSuccess:
    "Booking confirmed! Reference {reference}. {rooms} {roomType} room(s) reserved for {name}.",
  bookingFailed: "Booking failed. Please retry.",
  enterName: "Please enter the devotee name.",
  validPhone: "Enter a valid 10-digit Indian mobile number.",
  atLeastOneRoom: "Book at least 1 room.",
  onlyRooms: "Only {count} room(s) are available.",
  selectRoomError: "Please select an available room type.",
  fullyBookedError: "This room type is fully booked.",
  checkInPassedError: "The check-in time for this night has passed.",
  invalidBooking: "Please provide valid booking details.",
  unavailableRoom: "Selected room is no longer available. Refresh and try again.",
  languageChanged: "Language changed to {language}.",
} as const;

const malayalam: Record<keyof typeof english, string> = {
  appTitle: "ഭക്തർക്കുള്ള അതിഥി മന്ദിര ബുക്കിംഗ്",
  language: "ഭാഷ",
  english: "English",
  malayalam: "മലയാളം",
  findStay: "താമസം കണ്ടെത്തുക",
  findStayDescription:
    "ലഭ്യത പരിശോധിക്കാനും മുറികൾ ബുക്ക് ചെയ്യാനും അതിഥി മന്ദിരവും രാത്രിയും തിരഞ്ഞെടുക്കുക.",
  loadingGuestHouses: "അതിഥി മന്ദിരങ്ങളുടെയും മുറികളുടെ ലഭ്യതയും ലോഡ് ചെയ്യുന്നു…",
  loadErrorTitle: "അതിഥി മന്ദിരങ്ങൾ ലോഡ് ചെയ്യാനായില്ല",
  loadError: "അതിഥി മന്ദിരങ്ങൾ ലോഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
  retry: "വീണ്ടും ശ്രമിക്കുക",
  noGuestHouses: "ഇപ്പോൾ അതിഥി മന്ദിരങ്ങൾ ലഭ്യമല്ല.",
  demoFooter:
    "ഡെമോ ആപ്ലിക്കേഷൻ · ലഭ്യതയും ബുക്കിംഗുകളും താൽക്കാലിക ഡാറ്റയിലാണ് സൂക്ഷിക്കുന്നത്.",
  guestHouse: "അതിഥി മന്ദിരം",
  selectNight: "രാത്രി തിരഞ്ഞെടുക്കുക",
  roomAvailability: "മുറികളുടെ ലഭ്യത",
  availabilityForNight: "തിരഞ്ഞെടുത്ത രാത്രിയിലെ ലഭ്യത",
  loadingRooms: "മുറികളുടെ ലഭ്യത ലോഡ് ചെയ്യുന്നു…",
  roomAvailabilityError: "മുറികളുടെ ലഭ്യത ലോഡ് ചെയ്യാനായില്ല. വീണ്ടും ശ്രമിക്കുക.",
  noRoomInfo: "ഈ രാത്രിക്ക് മുറികളുടെ വിവരങ്ങൾ ലഭ്യമല്ല.",
  selected: "തിരഞ്ഞെടുത്തു",
  capacity: "{capacity} പേർക്ക് വരെ",
  perNight: "/ രാത്രി",
  checkIn: "ചെക്ക്-ഇൻ",
  remainingRooms: "ബാക്കിയുള്ള മുറികൾ",
  checkInPassed: "ചെക്ക്-ഇൻ സമയം കഴിഞ്ഞു",
  fullyBooked: "മുറികൾ പൂർണ്ണമായി ബുക്ക് ചെയ്തു",
  availableToBook: "ബുക്ക് ചെയ്യാൻ ലഭ്യമാണ്",
  devoteeDetails: "ഭക്തന്റെ വിവരങ്ങൾ",
  selectRoomToContinue: "തുടരാൻ മുകളിൽ ലഭ്യമായ മുറി തിരഞ്ഞെടുക്കുക.",
  devoteeName: "ഭക്തന്റെ പേര്",
  enterFullName: "പൂർണ്ണ പേര് നൽകുക",
  phoneNumber: "ഫോൺ നമ്പർ",
  mobilePlaceholder: "10 അക്ക മൊബൈൽ നമ്പർ",
  numberOfRooms: "മുറികളുടെ എണ്ണം",
  maxAvailable: "ലഭ്യമായ പരമാവധി: {count}",
  bookRooms: "മുറികൾ ബുക്ക് ചെയ്യുക",
  confirmingBooking: "ബുക്കിംഗ് സ്ഥിരീകരിക്കുന്നു…",
  bookingSuccess:
    "ബുക്കിംഗ് സ്ഥിരീകരിച്ചു! റഫറൻസ് {reference}. {name} നായി {rooms} {roomType} മുറി(കൾ) മാറ്റിവെച്ചു.",
  bookingFailed: "ബുക്കിംഗ് പരാജയപ്പെട്ടു. വീണ്ടും ശ്രമിക്കുക.",
  enterName: "ഭക്തന്റെ പേര് നൽകുക.",
  validPhone: "സാധുവായ 10 അക്ക ഇന്ത്യൻ മൊബൈൽ നമ്പർ നൽകുക.",
  atLeastOneRoom: "കുറഞ്ഞത് ഒരു മുറിയെങ്കിലും ബുക്ക് ചെയ്യുക.",
  onlyRooms: "{count} മുറി(കൾ) മാത്രമാണ് ലഭ്യമായത്.",
  selectRoomError: "ലഭ്യമായ ഒരു മുറി തിരഞ്ഞെടുക്കുക.",
  fullyBookedError: "ഈ മുറി വിഭാഗം പൂർണ്ണമായി ബുക്ക് ചെയ്തു.",
  checkInPassedError: "ഈ രാത്രിയുടെ ചെക്ക്-ഇൻ സമയം കഴിഞ്ഞു.",
  invalidBooking: "സാധുവായ ബുക്കിംഗ് വിവരങ്ങൾ നൽകുക.",
  unavailableRoom: "തിരഞ്ഞെടുത്ത മുറി ഇനി ലഭ്യമല്ല. പുതുക്കി വീണ്ടും ശ്രമിക്കുക.",
  languageChanged: "ഭാഷ {language} ആയി മാറ്റി.",
};

const messages = { en: english, ml: malayalam };

export function getSavedLanguage(): Language {
  return window.localStorage.getItem(languageStorageKey) === "ml" ? "ml" : "en";
}

export function translate(
  language: Language,
  key: keyof typeof english,
  values: Record<string, string | number> = {},
): string {
  return messages[language][key].replace(/\{(\w+)\}/g, (_, name: string) =>
    String(values[name] ?? ""),
  );
}

export function getBookingErrorMessage(
  error: unknown,
  language: Language,
): string {
  if (!(error instanceof Error)) return translate(language, "bookingFailed");
  if (language === "en") return error.message;
  if (error.message.includes("no longer available")) {
    return translate(language, "unavailableRoom");
  }
  if (error.message.includes("check-in time")) {
    return translate(language, "checkInPassedError");
  }
  const onlyRooms = error.message.match(/^Only (\d+) room/);
  if (onlyRooms) {
    return translate(language, "onlyRooms", { count: onlyRooms[1] });
  }
  if (error.message.includes("valid booking details")) {
    return translate(language, "invalidBooking");
  }
  return translate(language, "bookingFailed");
}

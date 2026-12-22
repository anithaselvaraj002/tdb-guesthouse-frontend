# TDB Guest House Booking Frontend

A React 18 + Vite demo for browsing guest houses, checking room availability for the next seven nights, and making a validated room booking. Styled with Tailwind CSS.

The application and mock API are written in TypeScript. The screen is composed from focused components for the header, house/night selectors, room availability, and booking form. The selected guest house and night are stored in the URL so links can be shared and browser history restores previous selections.

## Requirements
- Node.js 18+
- npm 9+

## Run locally
```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally http://localhost:5173).

## Tests and production build
```bash
npm test
npm run build
```

## Mock API
`src/api/mockApi.ts` simulates asynchronous API calls and maintains in-memory room inventory and booking records. It seeds 10 guest houses, each with three room types for the next seven nights. The data intentionally includes fully booked room types and past check-in times. Successful bookings decrement inventory and use idempotency keys so a retry does not create a second booking. Devotees can use **My bookings** to search by phone number and cancel eligible reservations. Shareable links include `houseId` and `night` query parameters for the selected guest house and night.

To see the API failure state, open the app with `?simulateError=1` (for example `http://localhost:5173/?simulateError=1`). Use `?simulateBookingResponseLoss=1` to simulate a booking accepted by the mock service whose response is lost; retrying safely returns the original confirmation. Use `?simulateCancellationError=1` to exercise cancellation rollback. The mock data resets when the page is refreshed.

## Accessibility and language
Use the language selector in the header to switch between English and Malayalam. The preference is saved in browser storage, dates and check-in times use the selected locale with the `Asia/Kolkata` time zone, and the page language is updated for assistive technology. The booking controls can be operated with the keyboard; booking success is announced and receives focus, while errors are announced as alerts.

Keyboard walkthrough: press `Tab` to reach the language, guest-house, and night selectors; use the arrow keys to choose options. Continue with `Tab` to a room card and press `Enter` to select it. Tab through the labeled name, phone, and room-quantity fields, then press `Enter` on **Book rooms**. The success message is announced and receives focus; booking errors are announced immediately.

## Booking rules
- Name is required.
- Phone must be a valid 10-digit Indian mobile number.
- Room quantity must be a positive integer and cannot exceed remaining inventory.
- Fully booked room types and room types whose check-in time has passed cannot be selected/booked.
- The mock API validates availability again when a booking is submitted.
- Duplicate submissions are guarded in the UI, and idempotency keys protect retries when a booking succeeded but its response was lost.
- Bookings can be looked up by their phone number and cancelled before the IST check-in time; the UI rolls back an optimistic cancellation if the API rejects it.
- Dates and check-in times are formatted and compared in India Standard Time (`Asia/Kolkata`), independent of the device time zone.

## Project checks
```bash
npm run typecheck
npm test
npm run build
```

The automated tests cover booking validation, keyboard-only booking, localized language persistence and dates, inventory updates and idempotent retries, safe form resubmission, booking lookup and cancellation rollback, IST check-in cutoffs, URL-restored selections, browser history, and stale availability responses.

## Notes
This is a frontend demonstration only. The mock API is in-memory and is not suitable for production or concurrent real-world bookings. A production implementation should use a server-side transactional inventory check, persistent storage, authentication, and appropriate personal-data protections.

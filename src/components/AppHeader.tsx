export default function AppHeader() {
  return (
    <header className="bg-temple-900 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-5 sm:px-6">
        <div
          className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-2xl"
          aria-hidden="true"
        >
          ॐ
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.2em] text-green-200">
            Travancore Devaswom Board
          </p>
          <h1 className="text-xl font-bold sm:text-2xl">
            Devotee Guest House Booking
          </h1>
        </div>
      </div>
    </header>
  );
}

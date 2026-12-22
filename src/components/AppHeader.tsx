import { translate, type Language } from "../utils/i18n";

interface AppHeaderProps {
  language: Language;
  onLanguageChange: (language: Language) => void;
}

export default function AppHeader({
  language,
  onLanguageChange,
}: AppHeaderProps) {
  return (
    <header className="bg-temple-900 text-white shadow-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <div className="flex items-center gap-4">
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
              {translate(language, "appTitle")}
            </h1>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <span>{translate(language, "language")}</span>
          <select
            value={language}
            onChange={(event) => {
              const nextLanguage = event.target.value;
              if (nextLanguage === "en" || nextLanguage === "ml") {
                onLanguageChange(nextLanguage);
              }
            }}
            className="rounded-lg border border-white/30 bg-temple-800 px-3 py-2 text-white outline-none focus-visible:ring-2 focus-visible:ring-green-200"
          >
            <option value="en">{translate(language, "english")}</option>
            <option value="ml">{translate(language, "malayalam")}</option>
          </select>
        </label>
      </div>
    </header>
  );
}

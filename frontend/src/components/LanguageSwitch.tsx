import { useI18n, type Lang } from "../i18n";

const options: { value: Lang; label: string; name: string }[] = [
  { value: "en", label: "EN", name: "English" },
  { value: "pt", label: "PT", name: "Português (Brasil)" },
];

export function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();

  return (
    <div className="lang-switch" role="group" aria-label={t.language}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          lang={option.value === "pt" ? "pt-BR" : "en"}
          aria-label={option.name}
          aria-pressed={lang === option.value}
          onClick={() => setLang(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

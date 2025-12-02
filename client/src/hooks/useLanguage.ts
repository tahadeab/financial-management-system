import { useState, useEffect, useCallback } from "react";
import type { Language } from "@/lib/i18n";
import { getTranslation, getLanguageDirection } from "@/lib/i18n";

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>("ar");
  const [isLoading, setIsLoading] = useState(true);

  // Initialize language from localStorage
  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language | null;
    if (savedLanguage && (savedLanguage === "ar" || savedLanguage === "en")) {
      setLanguageState(savedLanguage);
      document.documentElement.lang = savedLanguage;
      document.documentElement.dir = getLanguageDirection(savedLanguage);
    } else {
      // Default to Arabic
      setLanguageState("ar");
      document.documentElement.lang = "ar";
      document.documentElement.dir = "rtl";
    }
    setIsLoading(false);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("language", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = getLanguageDirection(lang);
  }, []);

  const t = useCallback(
    (key: string): string => {
      return getTranslation(language, key);
    },
    [language]
  );

  const direction = getLanguageDirection(language);

  return {
    language,
    setLanguage,
    t,
    direction,
    isRTL: language === "ar",
    isLoading,
  };
}

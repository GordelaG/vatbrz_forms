import en from "@/dictionaries/en.json";
import ptBr from "@/dictionaries/pt-br.json";

export type Lang = "pt-br" | "en";
export type Dictionary = typeof ptBr;

const dictionaries: Record<Lang, Dictionary> = {
  "pt-br": ptBr,
  en,
};

export function normalizeLang(lang?: string): Lang {
  return lang === "en" ? "en" : "pt-br";
}

export function getDictionarySync(lang?: string): Dictionary {
  return dictionaries[normalizeLang(lang)];
}

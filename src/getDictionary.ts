import "server-only";
import type { Dictionary, Lang } from "@/lib/i18n";

const loaders: Record<Lang, () => Promise<Dictionary>> = {
  en: () => import("./dictionaries/en.json").then((module) => module.default),
  "pt-br": () =>
    import("./dictionaries/pt-br.json").then((module) => module.default),
};

export const getDictionary = async (locale: string): Promise<Dictionary> => {
  return locale === "en" ? loaders.en() : loaders["pt-br"]();
};

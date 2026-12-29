import slugify from "slugify";
import { getSelectedLang } from "../redux/utils/appendLangToUrl";

// Slug of a name for the language that is being edited.
//  - English (or no language): latin letters only, lower case ("Aurelia Classic" -> "aurelia-classic").
//  - Any other language (fa / ar ...): the letters of that language are kept ("اورلیا کلاسیک" -> "اورلیا-کلاسیک"), because
//    slugify would turn them into latin sounds. Each language keeps its own slug in the `translation` of the record.
// `lang` is the language tab of the form; without it the language picked in the panel is used.
export const makeSlug = (text, lang, options = { lower: true, strict: true }) => {
  const value = String(text ?? "");
  const code = lang || getSelectedLang() || "en";
  if (code === "en") return slugify(value, options);
  return value
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670\u0640\u200C\u200D]/g, "") // Arabic marks, tatweel, zero-width joiners
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "") // keep letters / digits of any language
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
};

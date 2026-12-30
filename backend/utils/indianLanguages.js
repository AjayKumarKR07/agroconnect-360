const INDIAN_LANGUAGES = [
  { code: "auto", name: "Auto Detect", nativeName: "Auto", dir: "ltr" },
  { code: "en", name: "English", nativeName: "English", dir: "ltr" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", dir: "ltr" },
  { code: "kn", name: "Kannada", nativeName: "ಕನ್ನಡ", dir: "ltr" },
  { code: "te", name: "Telugu", nativeName: "తెలుగు", dir: "ltr" },
  { code: "ta", name: "Tamil", nativeName: "தமிழ்", dir: "ltr" },
  { code: "ml", name: "Malayalam", nativeName: "മലയാളം", dir: "ltr" },
  { code: "mr", name: "Marathi", nativeName: "मराठी", dir: "ltr" },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", dir: "ltr" },
  { code: "gu", name: "Gujarati", nativeName: "ગુજરાતી", dir: "ltr" },
  { code: "pa", name: "Punjabi", nativeName: "ਪੰਜਾਬੀ", dir: "ltr" },
  { code: "or", name: "Odia", nativeName: "ଓଡ଼ିଆ", dir: "ltr" },
  { code: "as", name: "Assamese", nativeName: "অসমীয়া", dir: "ltr" },
  { code: "ur", name: "Urdu", nativeName: "اردو", dir: "rtl" },
];

const LANGUAGE_ALIASES = {
  oriya: "or",
  bangla: "bn",
  panjabi: "pa",
};

const BY_LOOKUP = new Map();
for (const lang of INDIAN_LANGUAGES) {
  BY_LOOKUP.set(lang.code.toLowerCase(), lang);
  BY_LOOKUP.set(lang.name.toLowerCase(), lang);
  BY_LOOKUP.set(lang.nativeName.toLowerCase(), lang);
}
for (const [alias, targetCode] of Object.entries(LANGUAGE_ALIASES)) {
  const target = BY_LOOKUP.get(targetCode);
  if (target) BY_LOOKUP.set(alias, target);
}

const DEFAULT_LANG = INDIAN_LANGUAGES[0];

/**
 * Resolves a language code, English name, or native name to a supported Indian language entry.
 */
function resolveLanguage(input) {
  if (!input || typeof input !== "string") return DEFAULT_LANG;
  const key = input.trim().toLowerCase();
  return BY_LOOKUP.get(key) || DEFAULT_LANG;
}

/**
 * Builds an explicit LLM system directive enforcing the chosen Indian regional language or auto-detection.
 */
function buildLanguageDirective(input) {
  const lang = resolveLanguage(input);
  if (lang.code === "auto") {
    return (
      "LANGUAGE POLICY: Detect the language of the user's latest message automatically " +
      "(English or any Indian regional language such as Hindi, Kannada, Telugu, Tamil, Malayalam, " +
      "Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, or Urdu — including native script or Romanized text). " +
      "Respond clearly and naturally in that same language and script."
    );
  }
  if (lang.code === "en") {
    return "LANGUAGE POLICY: Respond clearly in English using simple Indian agricultural terminology and units.";
  }
  return (
    `LANGUAGE POLICY: Always write your ENTIRE response in ${lang.name} (${lang.nativeName}) script, ` +
    `using clear, natural everyday agricultural terminology suitable for Indian users in ${lang.name}. ` +
    `Even if the user asks in English or short keywords, translate and answer completely in ${lang.name} (${lang.nativeName}). ` +
    "Keep prices in ₹ and quantities in Indian units (kg, quintal, acre, litre)."
  );
}

module.exports = {
  INDIAN_LANGUAGES,
  resolveLanguage,
  buildLanguageDirective,
};

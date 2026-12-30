import { Globe } from "lucide-react";
import { REGIONAL_LANGUAGES } from "../utils/regionalLanguages";

const ACCENT_MAP = {
  farmer: { color: "#15803d", bg: "#f0fdf4", border: "#bbf7d0" },
  seller: { color: "#7c3aed", bg: "#f5f3ff", border: "#ddd6fe" },
  exporter: { color: "#b45309", bg: "#fffbeb", border: "#fde68a" },
};

export default function AssistantLanguageSelect({ value, onChange, portal = "farmer", disabled = false }) {
  const theme = ACCENT_MAP[portal] || ACCENT_MAP.farmer;

  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        background: theme.bg,
        border: `1px solid ${theme.border}`,
        borderRadius: 10,
        padding: "5px 10px",
        cursor: disabled ? "not-allowed" : "pointer",
        maxWidth: "100%",
      }}
    >
      <Globe size={14} color={theme.color} style={{ flexShrink: 0 }} />
      <select
        aria-label="Response language"
        value={value || "auto"}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        style={{
          border: "none",
          background: "transparent",
          color: "#0f172a",
          fontSize: 12.5,
          fontWeight: 600,
          fontFamily: "'Inter', sans-serif",
          outline: "none",
          cursor: disabled ? "not-allowed" : "pointer",
          maxWidth: 195,
        }}
      >
        {REGIONAL_LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code} style={{ background: "#ffffff", color: "#0f172a" }}>
            {lang.code === "auto"
              ? "Auto Detect (All Languages)"
              : lang.code === "en"
                ? "English"
                : `${lang.nativeName} · ${lang.name}`}
          </option>
        ))}
      </select>
    </label>
  );
}

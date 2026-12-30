/**
 * Adds whole calendar months to an ISO date string (YYYY-MM-DD), clamping
 * the day to the target month's last day (e.g. Aug 31 + 6m -> Feb 28).
 */
export function addMonthsToISODate(dateStr, months) {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(String(dateStr).trim())) return "";
  const [y, m, d] = String(dateStr).trim().split("-").map(Number);
  const totalMonths = (m - 1) + months;
  const targetYear = y + Math.floor(totalMonths / 12);
  const targetMonthIndex = ((totalMonths % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, targetMonthIndex + 1, 0)).getUTCDate();
  const clampedDay = Math.min(d, lastDayOfTargetMonth);
  const mm = String(targetMonthIndex + 1).padStart(2, "0");
  const dd = String(clampedDay).padStart(2, "0");
  return `${targetYear}-${mm}-${dd}`;
}

/**
 * Validates that harvestDate is at least `minMonths` (default 6) after sowingDate.
 * Returns "" when valid or an inline error message string when invalid.
 */
export function validateMinHarvestDuration(sowingDate, harvestDate, minMonths = 6) {
  if (!sowingDate || !harvestDate) return "";
  if (harvestDate < sowingDate) {
    return "Harvest date cannot be before sowing date. Please select minimum 6 to 8 months.";
  }
  const minDate = addMonthsToISODate(sowingDate, minMonths);
  if (minDate && harvestDate < minDate) {
    return `Please select minimum 6 to 8 months between sowing and harvest date (earliest: ${minDate}).`;
  }
  return "";
}

/**
 * Validates a form values object against per-field validation rules.
 *
 * Supported rules per field:
 * - required: boolean | string (custom error message, defaults to "Please fill in this field")
 * - positiveNumber: boolean | string (must be > 0)
 * - nonNegativeNumber: boolean | string (must be >= 0)
 * - phone: boolean (must be 10 digits)
 * - pincode: boolean (must be 6 digits)
 * - minLength: { length: number, message?: string }
 * - max: { value: number, message?: string }
 * - custom: (value, allValues) => string | ""
 */
export function validateFields(values, rules) {
  const errors = {};
  let firstInvalidKey = null;

  for (const [key, rule] of Object.entries(rules)) {
    const raw = values?.[key];
    const str = raw === null || raw === undefined ? "" : String(raw).trim();
    const isEmpty = str === "";

    const setErr = (msg) => {
      if (!errors[key]) {
        errors[key] = msg;
        if (!firstInvalidKey) firstInvalidKey = key;
      }
    };

    if (rule.required && isEmpty) {
      setErr(typeof rule.required === "string" ? rule.required : "Please fill in this field");
      continue;
    }

    if (isEmpty) continue;

    if (rule.minLength && str.length < rule.minLength.length) {
      setErr(rule.minLength.message || `Minimum ${rule.minLength.length} characters required`);
      continue;
    }

    if (rule.positiveNumber) {
      const num = Number(str);
      if (!Number.isFinite(num) || num <= 0) {
        setErr(typeof rule.positiveNumber === "string" ? rule.positiveNumber : "Enter a value greater than 0");
        continue;
      }
    }

    if (rule.nonNegativeNumber) {
      const num = Number(str);
      if (!Number.isFinite(num) || num < 0) {
        setErr(typeof rule.nonNegativeNumber === "string" ? rule.nonNegativeNumber : "Value cannot be negative");
        continue;
      }
    }

    if (rule.max && Number(str) > rule.max.value) {
      setErr(rule.max.message || `Cannot exceed ${rule.max.value}`);
      continue;
    }

    if (rule.phone && !/^\d{10}$/.test(str)) {
      setErr("Enter a valid 10-digit mobile number");
      continue;
    }

    if (rule.pincode && !/^\d{6}$/.test(str)) {
      setErr("Enter a valid 6-digit pincode");
      continue;
    }

    if (typeof rule.custom === "function") {
      const customErr = rule.custom(raw, values);
      if (customErr) setErr(customErr);
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    firstInvalidKey,
  };
}

/**
 * Scrolls to and focuses the first invalid field inside the form/container.
 */
export function focusFirstInvalidField(containerEl, fieldKey) {
  if (!fieldKey) return;
  const root = containerEl || document;
  const safeKey = String(fieldKey).replace(/"/g, '\\"');
  const el =
    root.querySelector(`[name="${safeKey}"]`) ||
    root.querySelector(`[data-field="${safeKey}"]`);
  if (el) {
    if (typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    if (typeof el.focus === "function") {
      el.focus({ preventScroll: true });
    }
  }
}

/**
 * Moves focus to the next empty required field when pressing Enter inside
 * single-line form controls so the user moves naturally through required inputs.
 */
export function handleEnterNextField(e, requiredKeys = []) {
  if (e.key !== "Enter") return;
  const tag = e.target?.tagName?.toLowerCase();
  if (tag === "textarea" || tag === "button") return;
  const form = e.target?.form || e.currentTarget;
  if (!form || !requiredKeys.length) return;

  const currentName = e.target?.name || e.target?.dataset?.field;
  const currentIdx = requiredKeys.indexOf(currentName);
  const ordered = currentIdx >= 0
    ? [...requiredKeys.slice(currentIdx + 1), ...requiredKeys.slice(0, currentIdx)]
    : requiredKeys;

  for (const key of ordered) {
    const safeKey = String(key).replace(/"/g, '\\"');
    const nextEl =
      form.querySelector(`[name="${safeKey}"]`) ||
      form.querySelector(`[data-field="${safeKey}"]`);
    if (nextEl && !nextEl.disabled && !String(nextEl.value || "").trim()) {
      e.preventDefault();
      if (typeof nextEl.scrollIntoView === "function") {
        nextEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      if (typeof nextEl.focus === "function") {
        nextEl.focus({ preventScroll: true });
      }
      return;
    }
  }
}

export const SMART_FARM_REQUIRED_ORDER = [
  "state",
  "district",
  "location",
  "farmArea",
  "areaUnit",
  "soilType",
  "irrigation",
  "waterSource",
  "season",
  "budget",
  "previousCrop",
];

export const SMART_FARM_VALIDATION_RULES = {
  state:        { required: "Please select a state" },
  district:     { required: "Please select a district" },
  location:     { required: "Please fill in your location / village" },
  farmArea:     { required: "Please fill in your farm area", positiveNumber: "Farm area must be greater than 0" },
  areaUnit:     { required: "Please select an area unit" },
  soilType:     { required: "Please select a soil type" },
  irrigation:   { required: "Please select irrigation availability" },
  waterSource:  { required: "Please select a water source" },
  season:       { required: "Please select a season" },
  budget:       { required: "Please fill in your farming budget", nonNegativeNumber: "Budget cannot be negative" },
  previousCrop: { required: "Please enter your previous crop" },
};

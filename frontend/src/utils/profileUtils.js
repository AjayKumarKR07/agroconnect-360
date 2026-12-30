export const ALLOWED_AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_AVATAR_FILE_BYTES = 5 * 1024 * 1024;

export function getUserInitials(name, fallback = "U") {
  const cleaned = String(name || "").trim();
  if (!cleaned) return String(fallback || "U").slice(0, 2).toUpperCase();
  return cleaned
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function validateAvatarFile(file) {
  if (!file) return "Please choose an image file";
  if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
    return "Only JPG, PNG, and WEBP images are supported";
  }
  if (Number(file.size || 0) > MAX_AVATAR_FILE_BYTES) {
    return "Photo must be smaller than 5 MB";
  }
  return "";
}

/**
 * Center-crops and scales a selected image to a compact square JPEG File in the browser.
 * Falls back cleanly to the original file if canvas / Image decoding is unavailable.
 */
export async function prepareAvatarUploadFile(file, targetSize = 360) {
  const err = validateAvatarFile(file);
  if (err) throw new Error(err);

  if (typeof document === "undefined" || typeof Image === "undefined" || typeof URL === "undefined") {
    return file;
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Could not decode image"));
      el.src = objectUrl;
    });

    const minSide = Math.min(img.width, img.height);
    if (!minSide) return file;

    const sx = Math.floor((img.width - minSide) / 2);
    const sy = Math.floor((img.height - minSide) / 2);
    const size = Math.min(targetSize, Math.max(160, minSide));

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.86));
    if (!blob) return file;

    const baseName = String(file.name || "avatar").replace(/\.[^.]+$/, "");
    return new File([blob], `${baseName}.jpg`, { type: "image/jpeg" });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * Calculates profile completeness across core identity, location, photo, bio, and farm info.
 */
export function calculateProfileCompletion(user = {}, role = "farmer", farm = null) {
  const phoneDigits = String(user?.phone || "").replace(/\D/g, "");
  const hasLocation = Boolean(String(user?.location || "").trim() || /^\d{6}$/.test(String(user?.pincode || "").trim()));
  const hasStateDist = Boolean(String(user?.state || "").trim() && String(user?.district || "").trim());

  const items = [
    { key: "avatar", label: "Profile Photo", done: Boolean(String(user?.avatar || "").trim()) },
    { key: "name", label: "Full Name", done: String(user?.name || "").trim().length >= 2 },
    { key: "phone", label: "10-Digit Mobile", done: phoneDigits.length === 10 },
    { key: "stateDistrict", label: "State & District", done: hasStateDist },
    { key: "locationPin", label: "Address / PIN", done: hasLocation },
    { key: "bio", label: "Bio Summary", done: String(user?.bio || "").trim().length >= 5 },
  ];

  if (role === "farmer") {
    items.push({
      key: "farm",
      label: "Farm Details",
      done: Boolean(String(farm?.farmName || user?.farmName || "").trim()),
    });
  }

  const completedCount = items.filter((item) => item.done).length;
  const totalCount = items.length;
  const percent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return { percent, completedCount, totalCount, items };
}

/**
 * Persists updated user object to localStorage and notifies layout components immediately.
 */
export function syncStoredUser(updatedUser) {
  if (typeof localStorage === "undefined" || !updatedUser) return updatedUser;
  const current = JSON.parse(localStorage.getItem("agroconnect_user") || "{}");
  const merged = { ...current, ...updatedUser };
  localStorage.setItem("agroconnect_user", JSON.stringify(merged));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("ac_user_update"));
  }
  return merged;
}

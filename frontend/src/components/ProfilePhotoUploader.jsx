import { useRef, useState } from "react";
import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { API_URL } from "../config/api";
import {
  getUserInitials,
  prepareAvatarUploadFile,
  syncStoredUser,
} from "../utils/profileUtils";

export default function ProfilePhotoUploader({
  user = {},
  accentColor = "#16a34a",
  size = 92,
  onUploaded,
  onError,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const initials = getUserInitials(user?.name, user?.role?.[0] || "U");
  const hasPhoto = Boolean(user?.avatar);

  const triggerPick = () => {
    if (!uploading) inputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const rawFile = e.target.files?.[0];
    e.target.value = "";
    if (!rawFile) return;

    setUploading(true);
    try {
      const processed = await prepareAvatarUploadFile(rawFile);
      const fd = new FormData();
      fd.append("avatar", processed);

      const token = localStorage.getItem("agroconnect_token");
      const res = await fetch(`${API_URL}/api/profile/avatar`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to upload profile photo");
      }

      const merged = syncStoredUser(data.user || { avatar: data.avatar });
      onUploaded?.(merged, "Profile photo updated!");
    } catch (err) {
      onError?.(err.message || "Photo upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = async () => {
    if (uploading || !hasPhoto) return;
    setUploading(true);
    try {
      const token = localStorage.getItem("agroconnect_token");
      const res = await fetch(`${API_URL}/api/profile/avatar`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to remove profile photo");
      }
      const merged = syncStoredUser(data.user || { avatar: "" });
      onUploaded?.(merged, "Profile photo removed.");
    } catch (err) {
      onError?.(err.message || "Failed to remove photo");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        {hasPhoto ? (
          <img
            src={user.avatar}
            alt={user.name || "Profile photo"}
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              objectFit: "cover",
              border: `3px solid ${accentColor}40`,
              boxShadow: `0 8px 22px ${accentColor}26`,
              display: "block",
            }}
          />
        ) : (
          <div
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${accentColor}, ${accentColor}cc)`,
              boxShadow: `0 8px 22px ${accentColor}28`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Space Grotesk', sans-serif",
              fontSize: Math.round(size * 0.34),
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            {initials}
          </div>
        )}

        <button
          type="button"
          onClick={triggerPick}
          disabled={uploading}
          title={hasPhoto ? "Change profile photo" : "Upload profile photo"}
          aria-label={hasPhoto ? "Change profile photo" : "Upload profile photo"}
          style={{
            position: "absolute",
            right: -2,
            bottom: -2,
            width: 30,
            height: 30,
            borderRadius: "50%",
            background: "#ffffff",
            border: `1.5px solid ${accentColor}`,
            color: accentColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: uploading ? "not-allowed" : "pointer",
            boxShadow: "0 2px 8px rgba(15,23,42,0.16)",
          }}
        >
          {uploading ? <Loader2 size={14} className="spin" /> : <Camera size={14} />}
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={triggerPick}
            disabled={uploading}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "6px 12px",
              borderRadius: 9,
              border: `1px solid ${accentColor}35`,
              background: `${accentColor}12`,
              color: accentColor,
              fontSize: 12,
              fontWeight: 700,
              fontFamily: "'Inter', sans-serif",
              cursor: uploading ? "not-allowed" : "pointer",
            }}
          >
            <Upload size={13} />
            {uploading ? "Uploading…" : hasPhoto ? "Change Photo" : "Upload Photo"}
          </button>

          {hasPhoto && (
            <button
              type="button"
              onClick={handleRemove}
              disabled={uploading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "6px 10px",
                borderRadius: 9,
                border: "1px solid #fecaca",
                background: "#fef2f2",
                color: "#dc2626",
                fontSize: 12,
                fontWeight: 600,
                fontFamily: "'Inter', sans-serif",
                cursor: uploading ? "not-allowed" : "pointer",
              }}
            >
              <Trash2 size={12} /> Remove
            </button>
          )}
        </div>
        <div style={{ fontSize: 11, color: "#64748b" }}>
          JPG, PNG or WEBP · max 5 MB
        </div>
      </div>
    </div>
  );
}

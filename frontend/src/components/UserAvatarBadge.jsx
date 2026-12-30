import { getUserInitials } from "../utils/profileUtils";

export default function UserAvatarBadge({
  user = {},
  fallbackLetter = "U",
  className = "",
  title,
  onClick,
  style = {},
}) {
  const initials = getUserInitials(user?.name, fallbackLetter);
  const avatarUrl = String(user?.avatar || "").trim();

  return (
    <div
      className={className}
      title={title}
      onClick={onClick}
      style={{
        overflow: "hidden",
        ...style,
      }}
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={user?.name || "User avatar"}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            borderRadius: "inherit",
          }}
        />
      ) : (
        initials
      )}
    </div>
  );
}

/**
 * Escapes HTML entities first to prevent XSS, then renders lightweight
 * markdown (**bold**, `inline code`, and line breaks) for AI chat replies.
 */
export function formatAiMarkdown(text, boldColor = "") {
  const escaped = String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const strongOpen = boldColor ? `<strong style="color:${boldColor}">` : "<strong>";
  return escaped
    .replace(/\*\*(.*?)\*\*/g, `${strongOpen}$1</strong>`)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");
}

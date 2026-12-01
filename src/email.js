import { siteInfo } from "./siteInfo";

export function buildMailto(subject, lines) {
  const body = lines.join("\r\n");
  return `mailto:${siteInfo.email}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

// The site has no backend, so messages open in the visitor's own email app.
export function openEmail(subject, lines) {
  window.location.href = buildMailto(subject, lines);
}

export function classifyAvailability(status) {
  if (status >= 200 && status < 300) return "PASS";
  if (status === 404 || status === 410) return "BROKEN";
  return "UNCONFIRMED";
}

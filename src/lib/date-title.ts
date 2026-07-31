// Map time string → ticket title
// time format: "Malam • 21:00" or "Pagi" or "18:00"
export function getDateNightTitle(time?: string): string {
  if (!time) return "Date Night"
  const t = time.toLowerCase()

  // slot name first (e.g. "Malam • 21:00")
  if (t.includes("pagi")) return "Sunrise Date"
  if (t.includes("siang")) return "Sunny Date"
  if (t.includes("sore")) return "Golden Hour Date"
  if (t.includes("malam")) return "Moonlight Date"

  // fallback: extract hour from a raw time like "18:00"
  const hour = parseInt(time, 10)
  if (!isNaN(hour)) {
    if (hour < 11) return "Sunrise Date"
    if (hour < 15) return "Sunny Date"
    if (hour < 18) return "Golden Hour Date"
    return "Moonlight Date"
  }
  return "Date Night"
}

// helper: check if a location string is a Google Maps link
export function isMapLink(loc: string): boolean {
  return /^https?:\/\/(www\.)?(google\.com\/maps|maps\.app\.goo\.gl|goo\.gl|maps\.google\.com)/i.test(loc.trim())
}

// extract display text from a google maps url if present, else return as-is
export function mapLink(loc: string): string {
  return loc.trim()
}

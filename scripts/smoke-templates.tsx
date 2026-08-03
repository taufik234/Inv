// Smoke test: render ketiga template tiket via dispatcher, cek marker khas.
// Jalankan: npx tsx scripts/smoke-templates.tsx
import { renderToString } from "react-dom/server"
import { createElement } from "react"
import { TicketCard } from "../src/components/ticket-card"

const mock = {
  _id: "jinv2026preview000000000000000",
  inviteeName: "Raka",
  dateSelected: "2026-02-14",
  timeSelected: "Malam • 19:00",
  locationName: "Kafe Senja, Bandung",
  locationUrl: "https://maps.google.com/?q=test",
  activities: "Dinner Romantis, Live Acoustic",
  dressCode: "Elegant",
  message: "Malam ini untuk kita berdua",
}

const cases: { template: "modern" | "luxury" | "brut" | "tech"; marker: string }[] = [
  { template: "modern", marker: "Preview Mode" },
  { template: "luxury", marker: "Premium Invitation" },
  { template: "brut", marker: "INVITATION TICKET" },
  { template: "tech", marker: "Invitation For" },
]

let fail = 0
for (const c of cases) {
  const html = renderToString(createElement(TicketCard, { invitation: { ...mock, template: c.template } }))
  const ok = html.includes(c.marker)
  console.log(`${ok ? "PASS" : "FAIL"} template=${c.template} marker="${c.marker}" len=${html.length}`)
  if (!ok) {
    fail++
    // cek nama doi tampil juga
    console.log(`   includeName=${html.includes("Raka")} includeLoc=${html.includes("Kafe Senja")}`)
  }
}
console.log(fail === 0 ? "\nALL TEMPLATES RENDER OK" : `\n${fail} FAILED`)
process.exit(fail === 0 ? 0 : 1)

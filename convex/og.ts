import { httpAction } from "./_generated/server"
import { api } from "./_generated/api"

export const invitationOG = httpAction(async (ctx, request) => {
  // Extract invitation ID from URL path /i/[id]
  const url = new URL(request.url)
  const segments = url.pathname.split("/")
  const id = segments[segments.length - 1]

  if (!id || !(id.length === 28 && id.startsWith("j"))) {
    return new Response("Not found", { status: 404 })
  }

  try {
    const invitation = await ctx.runQuery(api.invitations.get, { id: id as any })

    if (!invitation) {
      return new Response("Not found", { status: 404 })
    }

    const name = invitation.inviteeName
    const title = `Undangan untuk ${name} 💕`
    const desc = invitation.message || `Seseorang spesial mengajak ${name} kencan. Mau?`
    const siteUrl = process.env.SITE_URL ?? "https://invitation.vercel.app"
    // Bug #2: OG preview = photoUrl (jika ada), kalau tidak ada fallback default.
    // Template label ikut biar pengirim tahu gaya tiketnya.
    const templateLabel =
      invitation.template === "luxury" ? "Template Luxury" :
      invitation.template === "brut" ? "Template Brut" :
      "Template Modern"
    const imageUrl = invitation.photoUrl
      ? invitation.photoUrl
      : `${siteUrl}/og-default.png`

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <meta name="description" content="${desc}" />

  <!-- Open Graph -->
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${imageUrl}" />
  <meta property="og:image:width" content="800" />
  <meta property="og:image:height" content="420" />
  <meta property="og:url" content="${siteUrl}/i/${id}" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="id_ID" />

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${imageUrl}" />

  <!-- Redirect ke halaman undangan yang sebenarnya (Bug #1) -->
  <meta http-equiv="refresh" content="0; url=/i/${id}" />
</head>
<body>
  <p>${title} - ${templateLabel}</p>
  <script>window.location.href="/i/${id}";</script>
</body>
</html>`

    return new Response(html, {
      status: 200,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    })
  } catch {
    return new Response("Not found", { status: 404 })
  }
})

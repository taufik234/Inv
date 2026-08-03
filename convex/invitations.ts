import { v } from "convex/values"
import { mutation, query } from "./_generated/server"
import { authComponent } from "./auth"

// Sanitasi string: trim + hilangkan koma ganda; tak jadi empty → undefined.
function clean(v?: string, max = 500): string | undefined {
  if (!v) return undefined
  const s = v.trim().slice(0, max)
  return s || undefined
}

// Validasi tanggal: tak boleh di masa lalu (hari ini masih OK).
function isPastDate(dateStr?: string): boolean {
  if (!dateStr) return false
  const d = new Date(dateStr + "T12:00:00")
  if (isNaN(d.getTime())) return true // format invalid = tolak
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  d.setHours(0, 0, 0, 0)
  return d < today
}

export const create = mutation({
  args: {
    inviteeName: v.string(),
    senderName: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    message: v.optional(v.string()),
    dateSelected: v.optional(v.string()),
    timeSelected: v.optional(v.string()),
    locationName: v.optional(v.string()),
    locationUrl: v.optional(v.string()),
    activities: v.optional(v.string()),
    dressCode: v.optional(v.string()),
    template: v.optional(v.union(v.literal("modern"), v.literal("luxury"), v.literal("brut"), v.literal("tech"))),
  },
  handler: async (ctx, args) => {
    // #9: userId ditentukan server. Jika login → user._id; guest → undefined.
    // Client TIDAK bisa spoof userId via arg.
    const user = await authComponent.getAuthUser(ctx)
    const userId = user?._id ?? undefined

    const inviteeName = clean(args.inviteeName, 60)
    if (!inviteeName) throw new Error("Nama doi wajib diisi")

    // Bug #4: validasi & sanitasi.
    if (isPastDate(args.dateSelected)) throw new Error("Tanggal tidak boleh di masa lalu")
    const locationUrl = clean(args.locationUrl, 200)
    if (locationUrl && !/^https?:\/\//i.test(locationUrl)) {
      throw new Error("Link lokasi harus berupa URL valid (http/https)")
    }
    // photoUrl: jaga tetap data URL/base64 atau http, batas besar.
    const photoUrl = clean(args.photoUrl, 1_500_000)
    // activities: bersihkan spasi/koma ganda jadi separator rapi.
    const activities = clean(args.activities)
      ?.split(",")
      .map(a => a.trim())
      .filter(Boolean)
      .slice(0, 12)
      .join(", ")

    const id = await ctx.db.insert("invitations", {
      inviteeName,
      senderName: clean(args.senderName, 60),
      photoUrl,
      message: clean(args.message, 500),
      dateSelected: clean(args.dateSelected, 20),
      timeSelected: clean(args.timeSelected, 20),
      locationName: clean(args.locationName, 100),
      locationUrl,
      activities,
      dressCode: clean(args.dressCode, 60),
      status: "PENDING",
      userId,
      createdAt: Date.now(),
      template: args.template,
    })
    return id
  },
})

// Fase 3: update undangan. Owner-only (atau guest yang punya aset belum terklaim).
export const update = mutation({
  args: {
    id: v.id("invitations"),
    inviteeName: v.optional(v.string()),
    senderName: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    message: v.optional(v.string()),
    dateSelected: v.optional(v.string()),
    timeSelected: v.optional(v.string()),
    locationName: v.optional(v.string()),
    locationUrl: v.optional(v.string()),
    activities: v.optional(v.string()),
    dressCode: v.optional(v.string()),
    template: v.optional(v.union(v.literal("modern"), v.literal("luxury"), v.literal("brut"), v.literal("tech"))),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    const inv = await ctx.db.get(args.id)
    if (!inv) throw new Error("Undangan tidak ditemukan")
    // Owner check: kalau undangan punya pemilik, harus user itu. Guest aset (tanpa pemilik) boleh edit.
    if (inv.userId && user?._id !== inv.userId) throw new Error("Bukan undangan kamu")

    const inviteeName = clean(args.inviteeName, 60)
    if (!inviteeName) throw new Error("Nama doi wajib diisi")
    if (isPastDate(args.dateSelected)) throw new Error("Tanggal tidak boleh di masa lalu")
    const locationUrl = clean(args.locationUrl, 200)
    if (locationUrl && !/^https?:\/\//i.test(locationUrl)) {
      throw new Error("Link lokasi harus berupa URL valid (http/https)")
    }
    const activities = clean(args.activities)
      ?.split(",")
      .map(a => a.trim())
      .filter(Boolean)
      .slice(0, 12)
      .join(", ")

    await ctx.db.patch(args.id, {
      inviteeName,
      senderName: clean(args.senderName, 60),
      photoUrl: clean(args.photoUrl, 1_500_000),
      message: clean(args.message, 500),
      dateSelected: clean(args.dateSelected, 20),
      timeSelected: clean(args.timeSelected, 20),
      locationName: clean(args.locationName, 100),
      locationUrl,
      activities,
      dressCode: clean(args.dressCode, 60),
      template: args.template,
    })
    return args.id
  },
})

// #5: Attach localStorage (guest) invitations ke user login.
// Hanya patch invitation yang BELUM punya userId (aset guest tak terklaim).
export const claimLocal = mutation({
  args: { ids: v.array(v.id("invitations")) },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    if (!user) return 0
    const userId = user._id
    let claimed = 0
    for (const id of args.ids) {
      const inv = await ctx.db.get(id)
      // Hanya klaim jika belum dimiliki siapa pun.
      if (inv && !inv.userId) {
        await ctx.db.patch(id, { userId })
        claimed++
      }
    }
    return claimed
  },
})

export const get = query({
  args: { id: v.id("invitations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id)
  },
})

export const listByUser = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("invitations")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect()
  },
})

export const remove = mutation({
  args: { id: v.id("invitations") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx)
    if (!user) throw new Error("Harus login untuk menghapus")
    const inv = await ctx.db.get(args.id)
    if (!inv) return
    // Owner-only: cegah hapus undangan orang lain.
    if (inv.userId && inv.userId !== user._id) throw new Error("Bukan undangan kamu")
    await ctx.db.delete(args.id)
  },
})

export const updateStatus = mutation({
  args: {
    id: v.id("invitations"),
    status: v.union(v.literal("PENDING"), v.literal("ACCEPTED"), v.literal("REJECTED")),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, { status: args.status })
  },
})

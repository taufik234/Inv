import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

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
    userId: v.optional(v.string()),
    template: v.optional(v.union(v.literal("modern"), v.literal("luxury"), v.literal("brut"))),
  },
  handler: async (ctx, args) => {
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
      userId: args.userId,
      createdAt: Date.now(),
      template: args.template,
    })
    return id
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

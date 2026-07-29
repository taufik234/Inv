import { v } from "convex/values"
import { mutation, query } from "./_generated/server"

export const create = mutation({
  args: {
    inviteeName: v.string(),
    photoUrl: v.optional(v.string()),
    message: v.optional(v.string()),
    userId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("invitations", {
      inviteeName: args.inviteeName,
      photoUrl: args.photoUrl,
      message: args.message,
      status: "PENDING",
      userId: args.userId,
      createdAt: Date.now(),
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

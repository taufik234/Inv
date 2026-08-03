import { v } from "convex/values"
import { mutation } from "./_generated/server"

export const accept = mutation({
  args: {
    invitationId: v.id("invitations"),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("responses", {
      invitationId: args.invitationId,
      message: args.message,
      respondedAt: Date.now(),
    })

    await ctx.db.patch(args.invitationId, {
      status: "ACCEPTED",
    })
  },
})

// Fase 3: tolak undangan. Simpan response + set status REJECTED.
export const reject = mutation({
  args: {
    invitationId: v.id("invitations"),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("responses", {
      invitationId: args.invitationId,
      message: args.message || "Menolak undangan",
      respondedAt: Date.now(),
    })

    await ctx.db.patch(args.invitationId, {
      status: "REJECTED",
    })
  },
})

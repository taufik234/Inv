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

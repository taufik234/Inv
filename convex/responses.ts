import { v } from "convex/values"
import { mutation } from "./_generated/server"

export const submit = mutation({
  args: {
    invitationId: v.id("invitations"),
    dateSelected: v.optional(v.string()),
    timeSelected: v.optional(v.string()),
    activities: v.optional(v.string()),
    dressCode: v.optional(v.string()),
    message: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("responses", {
      invitationId: args.invitationId,
      dateSelected: args.dateSelected,
      timeSelected: args.timeSelected,
      activities: args.activities,
      dressCode: args.dressCode,
      message: args.message,
      respondedAt: Date.now(),
    })

    await ctx.db.patch(args.invitationId, {
      status: "ACCEPTED",
    })
  },
})

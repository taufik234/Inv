import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({
  invitations: defineTable({
    inviteeName: v.string(),
    photoUrl: v.optional(v.string()),
    message: v.optional(v.string()),
    status: v.union(v.literal("PENDING"), v.literal("ACCEPTED"), v.literal("REJECTED")),
    userId: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_status", ["status"]),

  responses: defineTable({
    invitationId: v.id("invitations"),
    dateSelected: v.optional(v.string()),
    timeSelected: v.optional(v.string()),
    activities: v.optional(v.string()),
    dressCode: v.optional(v.string()),
    message: v.optional(v.string()),
    respondedAt: v.number(),
  })
    .index("by_invitationId", ["invitationId"]),
})

import { defineSchema, defineTable } from "convex/server"
import { v } from "convex/values"

export default defineSchema({

  invitations: defineTable({
    inviteeName: v.string(),
    senderName: v.optional(v.string()),
    photoUrl: v.optional(v.string()),
    message: v.optional(v.string()),
    dateSelected: v.optional(v.string()),
    timeSelected: v.optional(v.string()),
    locationName: v.optional(v.string()),
    locationUrl: v.optional(v.string()),
    // legacy field — dokumen lama masih pakai ini
    location: v.optional(v.string()),
    activities: v.optional(v.string()),
    dressCode: v.optional(v.string()),
    status: v.union(v.literal("PENDING"), v.literal("ACCEPTED"), v.literal("REJECTED")),
    userId: v.optional(v.string()),
    createdAt: v.number(),
    template: v.optional(v.union(v.literal("modern"), v.literal("luxury"), v.literal("brut"), v.literal("tech"))),
  })
    .index("by_userId", ["userId"])
    .index("by_status", ["status"]),

  responses: defineTable({
    invitationId: v.id("invitations"),
    message: v.optional(v.string()),
    respondedAt: v.number(),
  })
    .index("by_invitationId", ["invitationId"]),
})

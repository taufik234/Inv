"use client"

import { useQuery } from "convex/react"
import { api } from "../../convex/_generated/api"
import type { Id } from "../../convex/_generated/dataModel"

// #8: Satu sumber fetch invitation. undefined = loading, null = tak ada/hapus.
// Dipakai Invitation & GuestSuccess — hindari duplikasi query logic.
export function useInvitationData(id: Id<"invitations"> | undefined) {
  const invitation = useQuery(
    api.invitations.get,
    id ? { id } : "skip"
  )
  return {
    invitation,
    loading: invitation === undefined,
    missing: invitation === null,
  }
}

import { query } from "./_generated/server";
import { authComponent } from "./auth";

export const getCurrentUser = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    return user;
  },
});

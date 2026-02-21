import { query } from "./_generated/server";
import { v } from "convex/values";
import { requireUser } from "./permissions";

export const recent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const limit = Math.min(Math.max(args.limit ?? 30, 1), 100);

    const logs = await ctx.db
      .query("activityLogs")
      .withIndex("by_actor", (q) => q.eq("actorId", userId))
      .order("desc")
      .take(limit);

    return logs;
  },
});

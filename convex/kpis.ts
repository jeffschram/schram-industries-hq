import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireCompanyOwner, requireUser, writeAuditLog } from "./permissions";

const cadence = v.union(v.literal("weekly"), v.literal("monthly"), v.literal("quarterly"));

export const list = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    await requireCompanyOwner(ctx, args.companyId);
    return await ctx.db
      .query("kpis")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("kpis") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const kpi = await ctx.db.get(args.id);
    if (!kpi || kpi.createdBy !== userId) {
      throw new Error("KPI not found or not authorized");
    }
    return kpi;
  },
});

export const create = mutation({
  args: {
    companyId: v.id("companies"),
    strategyId: v.optional(v.id("strategies")),
    name: v.string(),
    description: v.optional(v.string()),
    unit: v.string(),
    cadence,
    target: v.number(),
    current: v.number(),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireCompanyOwner(ctx, args.companyId);

    if (args.strategyId) {
      const strategy = await ctx.db.get(args.strategyId);
      if (!strategy || strategy.createdBy !== userId || strategy.companyId !== args.companyId) {
        throw new Error("Strategy not found or not authorized");
      }
    }

    const id = await ctx.db.insert("kpis", {
      ...args,
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "kpi",
      entityId: id,
      action: "create",
      summary: `Created KPI: ${args.name}`,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("kpis"),
    strategyId: v.optional(v.id("strategies")),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    unit: v.optional(v.string()),
    cadence: v.optional(cadence),
    target: v.optional(v.number()),
    current: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const kpi = await ctx.db.get(args.id);
    if (!kpi || kpi.createdBy !== userId) {
      throw new Error("KPI not found or not authorized");
    }

    if (args.strategyId) {
      const strategy = await ctx.db.get(args.strategyId);
      if (!strategy || strategy.createdBy !== userId || strategy.companyId !== kpi.companyId) {
        throw new Error("Strategy not found or not authorized");
      }
    }

    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(Object.entries(updates).filter(([_, value]) => value !== undefined));

    await ctx.db.patch(id, filteredUpdates);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "kpi",
      entityId: id,
      action: "update",
      summary: `Updated KPI: ${id}`,
      metadata: filteredUpdates,
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("kpis") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const kpi = await ctx.db.get(args.id);
    if (!kpi || kpi.createdBy !== userId) {
      throw new Error("KPI not found or not authorized");
    }

    await ctx.db.delete(args.id);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "kpi",
      entityId: args.id,
      action: "delete",
      summary: `Deleted KPI: ${args.id}`,
    });

    return args.id;
  },
});

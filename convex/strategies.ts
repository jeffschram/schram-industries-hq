import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireCompanyOwner, requireUser, writeAuditLog } from "./permissions";

export const list = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    await requireCompanyOwner(ctx, args.companyId);
    return await ctx.db
      .query("strategies")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("strategies") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const strategy = await ctx.db.get(args.id);
    if (!strategy || strategy.createdBy !== userId) {
      throw new Error("Strategy not found or not authorized");
    }
    return strategy;
  },
});

export const create = mutation({
  args: {
    companyId: v.id("companies"),
    title: v.string(),
    description: v.string(),
    status: v.union(v.literal("active"), v.literal("paused"), v.literal("completed")),
    horizon: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireCompanyOwner(ctx, args.companyId);

    const id = await ctx.db.insert("strategies", {
      ...args,
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "strategy",
      entityId: id,
      action: "create",
      summary: `Created strategy: ${args.title}`,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("strategies"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    status: v.optional(v.union(v.literal("active"), v.literal("paused"), v.literal("completed"))),
    horizon: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const strategy = await ctx.db.get(args.id);
    if (!strategy || strategy.createdBy !== userId) {
      throw new Error("Strategy not found or not authorized");
    }

    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(Object.entries(updates).filter(([_, value]) => value !== undefined));

    await ctx.db.patch(id, filteredUpdates);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "strategy",
      entityId: id,
      action: "update",
      summary: `Updated strategy: ${id}`,
      metadata: filteredUpdates,
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("strategies") },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);
    const strategy = await ctx.db.get(args.id);
    if (!strategy || strategy.createdBy !== userId) {
      throw new Error("Strategy not found or not authorized");
    }

    await ctx.db.delete(args.id);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "strategy",
      entityId: args.id,
      action: "delete",
      summary: `Deleted strategy: ${args.id}`,
    });

    return args.id;
  },
});

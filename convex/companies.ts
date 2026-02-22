import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireCompanyOwner, requireUser, writeAuditLog } from "./permissions";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);

    return await ctx.db
      .query("companies")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("companies") },
  handler: async (ctx, args) => {
    const { company } = await requireCompanyOwner(ctx, args.id);
    return company;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    url: v.optional(v.string()),
    description: v.string(),
    goals: v.array(v.string()),
    accentColor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);

    const id = await ctx.db.insert("companies", {
      ...args,
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "company",
      entityId: id,
      action: "create",
      summary: `Created company: ${args.name}`,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("companies"),
    name: v.optional(v.string()),
    url: v.optional(v.string()),
    description: v.optional(v.string()),
    goals: v.optional(v.array(v.string())),
    accentColor: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireCompanyOwner(ctx, args.id);

    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined),
    );

    await ctx.db.patch(id, filteredUpdates);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "company",
      entityId: id,
      action: "update",
      summary: `Updated company: ${id}`,
      metadata: filteredUpdates,
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("companies") },
  handler: async (ctx, args) => {
    const { userId } = await requireCompanyOwner(ctx, args.id);

    await ctx.db.delete(args.id);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "company",
      entityId: args.id,
      action: "delete",
      summary: `Deleted company: ${args.id}`,
    });

    return args.id;
  },
});

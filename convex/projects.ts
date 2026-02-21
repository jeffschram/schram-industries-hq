import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireCompanyOwner, requireProjectOwner, requireUser, writeAuditLog } from "./permissions";

export const list = query({
  args: { companyId: v.optional(v.id("companies")) },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);

    if (args.companyId) {
      await requireCompanyOwner(ctx, args.companyId);
      const projects = await ctx.db
        .query("projects")
        .withIndex("by_company", (q) => q.eq("companyId", args.companyId!))
        .collect();

      return projects.filter((project) => project.createdBy === userId);
    }

    return await ctx.db
      .query("projects")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .collect();
  },
});

export const get = query({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const { project } = await requireProjectOwner(ctx, args.id);
    return project;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    url: v.optional(v.string()),
    description: v.string(),
    goals: v.array(v.string()),
    companyId: v.id("companies"),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireCompanyOwner(ctx, args.companyId);

    const id = await ctx.db.insert("projects", {
      ...args,
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "project",
      entityId: id,
      action: "create",
      summary: `Created project: ${args.name}`,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("projects"),
    name: v.optional(v.string()),
    url: v.optional(v.string()),
    description: v.optional(v.string()),
    goals: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireProjectOwner(ctx, args.id);

    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined),
    );

    await ctx.db.patch(id, filteredUpdates);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "project",
      entityId: id,
      action: "update",
      summary: `Updated project: ${id}`,
      metadata: filteredUpdates,
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("projects") },
  handler: async (ctx, args) => {
    const { userId } = await requireProjectOwner(ctx, args.id);

    await ctx.db.delete(args.id);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "project",
      entityId: args.id,
      action: "delete",
      summary: `Deleted project: ${args.id}`,
    });

    return args.id;
  },
});

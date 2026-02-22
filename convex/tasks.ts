import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { requireCompanyOwner, requireProjectOwner, requireTaskOwner, requireUser, writeAuditLog } from "./permissions";

export const list = query({
  args: {
    projectId: v.optional(v.id("projects")),
    state: v.optional(
      v.union(
        v.literal("todo"),
        v.literal("in_progress"),
        v.literal("review"),
        v.literal("done"),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const userId = await requireUser(ctx);

    if (args.projectId) {
      await requireProjectOwner(ctx, args.projectId);
      const tasks = await ctx.db
        .query("tasks")
        .withIndex("by_project", (q) => q.eq("projectId", args.projectId!))
        .collect();

      if (args.state) {
        return tasks.filter((task) => task.state === args.state);
      }

      return tasks;
    }

    const assigned = await ctx.db
      .query("tasks")
      .withIndex("by_assigned_to", (q) => q.eq("assignedTo", userId))
      .collect();

    const created = await ctx.db
      .query("tasks")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .collect();

    const deduped = new Map([...assigned, ...created].map((task) => [task._id, task]));
    return [...deduped.values()];
  },
});

export const get = query({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const { task } = await requireTaskOwner(ctx, args.id);
    return task;
  },
});

export const listByCompany = query({
  args: { companyId: v.id("companies") },
  handler: async (ctx, args) => {
    await requireCompanyOwner(ctx, args.companyId);

    const projects = await ctx.db
      .query("projects")
      .withIndex("by_company", (q) => q.eq("companyId", args.companyId))
      .collect();

    const projectNameById = new Map(projects.map((p) => [p._id, p.name]));

    const taskGroups = await Promise.all(
      projects.map((project) =>
        ctx.db
          .query("tasks")
          .withIndex("by_project", (q) => q.eq("projectId", project._id))
          .collect(),
      ),
    );

    return taskGroups.flat().map((task) => ({
      ...task,
      projectName: projectNameById.get(task.projectId) ?? "Unknown Project",
    }));
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    state: v.union(
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("review"),
      v.literal("done"),
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent"),
    ),
    dueDate: v.optional(v.number()),
    projectId: v.id("projects"),
    assignedTo: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireProjectOwner(ctx, args.projectId);

    const id = await ctx.db.insert("tasks", {
      ...args,
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "task",
      entityId: id,
      action: "create",
      summary: `Created task: ${args.title}`,
    });

    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("tasks"),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    state: v.optional(
      v.union(
        v.literal("todo"),
        v.literal("in_progress"),
        v.literal("review"),
        v.literal("done"),
      ),
    ),
    priority: v.optional(
      v.union(
        v.literal("low"),
        v.literal("medium"),
        v.literal("high"),
        v.literal("urgent"),
      ),
    ),
    dueDate: v.optional(v.number()),
    assignedTo: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireTaskOwner(ctx, args.id);

    const { id, ...updates } = args;
    const filteredUpdates = Object.fromEntries(
      Object.entries(updates).filter(([_, value]) => value !== undefined),
    );

    await ctx.db.patch(id, filteredUpdates);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "task",
      entityId: id,
      action: "update",
      summary: `Updated task: ${id}`,
      metadata: filteredUpdates,
    });

    return id;
  },
});

export const remove = mutation({
  args: { id: v.id("tasks") },
  handler: async (ctx, args) => {
    const { userId } = await requireTaskOwner(ctx, args.id);

    await ctx.db.delete(args.id);

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "task",
      entityId: args.id,
      action: "delete",
      summary: `Deleted task: ${args.id}`,
    });

    return args.id;
  },
});

export const updateState = mutation({
  args: {
    id: v.id("tasks"),
    state: v.union(
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("review"),
      v.literal("done"),
    ),
  },
  handler: async (ctx, args) => {
    const { userId } = await requireTaskOwner(ctx, args.id);

    await ctx.db.patch(args.id, { state: args.state });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "task",
      entityId: args.id,
      action: "state_change",
      summary: `Changed task state to ${args.state}`,
      metadata: { state: args.state },
    });

    return args.id;
  },
});

export const createForCompany = mutation({
  args: {
    companyId: v.id("companies"),
    title: v.string(),
    description: v.optional(v.string()),
    state: v.union(v.literal("todo"), v.literal("in_progress"), v.literal("review"), v.literal("done")),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent")),
    dueDate: v.optional(v.number()),
    assignedTo: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const { userId, company } = await requireCompanyOwner(ctx, args.companyId);

    const projects = await ctx.db
      .query("projects")
      .withIndex("by_company", (q) => q.eq("companyId", company._id))
      .collect();

    let projectId = projects[0]?._id;
    if (!projectId) {
      projectId = await ctx.db.insert("projects", {
        companyId: company._id,
        createdBy: userId,
        name: "General",
        description: "Auto-created default project for company-level tasks",
        goals: [],
      });
    }

    const id = await ctx.db.insert("tasks", {
      title: args.title,
      description: args.description,
      state: args.state,
      priority: args.priority,
      dueDate: args.dueDate,
      assignedTo: args.assignedTo,
      projectId,
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "user",
      entityType: "task",
      entityId: id,
      action: "create",
      summary: `Created task: ${args.title}`,
    });

    return id;
  },
});

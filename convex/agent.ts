import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { writeAuditLog } from "./permissions";

function assertAgentToken(token: string) {
  const expected = process.env.HQ_API_TOKEN;
  if (!expected) throw new Error("HQ_API_TOKEN is not configured");
  if (token !== expected) throw new Error("Invalid API token");
}

async function getAutomationUserId(ctx: any) {
  const users = await ctx.db.query("users").collect();
  const user = users[0];
  if (!user) throw new Error("No users found. Sign in to the app at least once before automation.");
  return user._id;
}

export const listCompanies = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);
    return await ctx.db
      .query("companies")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .collect();
  },
});

export const createCompany = mutation({
  args: {
    token: v.string(),
    name: v.string(),
    description: v.string(),
    url: v.optional(v.string()),
    goals: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);

    const id = await ctx.db.insert("companies", {
      name: args.name,
      description: args.description,
      url: args.url,
      goals: args.goals ?? [],
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "agent",
      entityType: "company",
      entityId: id,
      action: "create",
      summary: `Agent created company: ${args.name}`,
    });

    return id;
  },
});

export const listProjects = query({
  args: { token: v.string(), companyId: v.optional(v.id("companies")) },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);

    if (args.companyId) {
      const company = await ctx.db.get(args.companyId);
      if (!company || company.createdBy !== userId) {
        throw new Error("Company not found or not authorized");
      }
      return await ctx.db.query("projects").withIndex("by_company", (q) => q.eq("companyId", args.companyId!)).collect();
    }

    return await ctx.db.query("projects").withIndex("by_created_by", (q) => q.eq("createdBy", userId)).collect();
  },
});

export const createProject = mutation({
  args: {
    token: v.string(),
    companyId: v.id("companies"),
    name: v.string(),
    description: v.string(),
    url: v.optional(v.string()),
    goals: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);

    const company = await ctx.db.get(args.companyId);
    if (!company || company.createdBy !== userId) throw new Error("Company not found or not authorized");

    const id = await ctx.db.insert("projects", {
      companyId: args.companyId,
      name: args.name,
      description: args.description,
      url: args.url,
      goals: args.goals ?? [],
      createdBy: userId,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "agent",
      entityType: "project",
      entityId: id,
      action: "create",
      summary: `Agent created project: ${args.name}`,
    });

    return id;
  },
});

export const listTasks = query({
  args: { token: v.string(), projectId: v.optional(v.id("projects")) },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);

    if (args.projectId) {
      const project = await ctx.db.get(args.projectId);
      if (!project || project.createdBy !== userId) throw new Error("Project not found or not authorized");
      return await ctx.db.query("tasks").withIndex("by_project", (q) => q.eq("projectId", args.projectId!)).collect();
    }

    return await ctx.db.query("tasks").withIndex("by_created_by", (q) => q.eq("createdBy", userId)).collect();
  },
});

export const createTask = mutation({
  args: {
    token: v.string(),
    projectId: v.id("projects"),
    title: v.string(),
    description: v.optional(v.string()),
    state: v.optional(v.union(v.literal("todo"), v.literal("in_progress"), v.literal("review"), v.literal("done"))),
    priority: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent"))),
    dueDate: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);

    const project = await ctx.db.get(args.projectId);
    if (!project || project.createdBy !== userId) throw new Error("Project not found or not authorized");

    const id = await ctx.db.insert("tasks", {
      projectId: args.projectId,
      title: args.title,
      description: args.description,
      state: args.state ?? "todo",
      priority: args.priority ?? "medium",
      dueDate: args.dueDate,
      createdBy: userId,
      assignedTo: undefined,
    });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "agent",
      entityType: "task",
      entityId: id,
      action: "create",
      summary: `Agent created task: ${args.title}`,
    });

    return id;
  },
});

export const updateTaskState = mutation({
  args: {
    token: v.string(),
    taskId: v.id("tasks"),
    state: v.union(v.literal("todo"), v.literal("in_progress"), v.literal("review"), v.literal("done")),
  },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const userId = await getAutomationUserId(ctx as any);

    const task = await ctx.db.get(args.taskId);
    if (!task) throw new Error("Task not found");
    const project = await ctx.db.get(task.projectId);
    if (!project || project.createdBy !== userId) throw new Error("Task not authorized");

    await ctx.db.patch(args.taskId, { state: args.state });

    await writeAuditLog(ctx, {
      actorId: userId,
      source: "agent",
      entityType: "task",
      entityId: args.taskId,
      action: "state_change",
      summary: `Agent changed task state to ${args.state}`,
    });

    return args.taskId;
  },
});

export const getRecentActivity = query({
  args: { token: v.string(), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    assertAgentToken(args.token);
    const limit = Math.min(Math.max(args.limit ?? 25, 1), 100);
    const logs = await ctx.db.query("activityLogs").order("desc").take(limit);
    return logs;
  },
});

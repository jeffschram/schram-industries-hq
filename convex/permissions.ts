import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

export async function requireUser(ctx: QueryCtx | MutationCtx): Promise<Id<"users">> {
  const userId = await getAuthUserId(ctx);
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function requireCompanyOwner(ctx: QueryCtx | MutationCtx, companyId: Id<"companies">) {
  const userId = await requireUser(ctx);
  const company = await ctx.db.get(companyId);
  if (!company || company.createdBy !== userId) {
    throw new Error("Company not found or not authorized");
  }
  return { userId, company };
}

export async function requireProjectOwner(ctx: QueryCtx | MutationCtx, projectId: Id<"projects">) {
  const userId = await requireUser(ctx);
  const project = await ctx.db.get(projectId);
  if (!project || project.createdBy !== userId) {
    throw new Error("Project not found or not authorized");
  }
  return { userId, project };
}

export async function requireTaskOwner(ctx: QueryCtx | MutationCtx, taskId: Id<"tasks">) {
  const userId = await requireUser(ctx);
  const task = await ctx.db.get(taskId);
  if (!task) throw new Error("Task not found");

  const project = await ctx.db.get(task.projectId);
  if (!project || project.createdBy !== userId) {
    throw new Error("Task not found or not authorized");
  }

  return { userId, task, project };
}

export async function writeAuditLog(
  ctx: MutationCtx,
  input: {
    actorId?: Id<"users">;
    source: "user" | "agent" | "system";
    entityType: "company" | "project" | "strategy" | "kpi" | "task";
    entityId: string;
    action: "create" | "update" | "delete" | "state_change";
    summary: string;
    metadata?: unknown;
  },
) {
  await ctx.db.insert("activityLogs", {
    actorId: input.actorId,
    source: input.source,
    entityType: input.entityType,
    entityId: input.entityId,
    action: input.action,
    summary: input.summary,
    metadataJson: input.metadata === undefined ? undefined : JSON.stringify(input.metadata),
  });
}

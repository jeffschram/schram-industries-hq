import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  companies: defineTable({
    name: v.string(),
    url: v.optional(v.string()),
    description: v.string(),
    goals: v.array(v.string()),
    createdBy: v.id("users"),
  }).index("by_created_by", ["createdBy"]),

  projects: defineTable({
    name: v.string(),
    url: v.optional(v.string()),
    description: v.string(),
    goals: v.array(v.string()),
    companyId: v.id("companies"),
    createdBy: v.id("users"),
  }).index("by_company", ["companyId"])
    .index("by_created_by", ["createdBy"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    state: v.union(
      v.literal("todo"),
      v.literal("in_progress"),
      v.literal("review"),
      v.literal("done")
    ),
    priority: v.union(
      v.literal("low"),
      v.literal("medium"),
      v.literal("high"),
      v.literal("urgent")
    ),
    dueDate: v.optional(v.number()),
    projectId: v.id("projects"),
    assignedTo: v.optional(v.id("users")),
    createdBy: v.id("users"),
  }).index("by_project", ["projectId"])
    .index("by_assigned_to", ["assignedTo"])
    .index("by_created_by", ["createdBy"])
    .index("by_state", ["state"])
    .index("by_due_date", ["dueDate"]),

  activityLogs: defineTable({
    actorId: v.optional(v.id("users")),
    source: v.union(v.literal("user"), v.literal("agent"), v.literal("system")),
    entityType: v.union(v.literal("company"), v.literal("project"), v.literal("task")),
    entityId: v.string(),
    action: v.union(v.literal("create"), v.literal("update"), v.literal("delete"), v.literal("state_change")),
    summary: v.string(),
    metadataJson: v.optional(v.string()),
  }).index("by_entity", ["entityType", "entityId"])
    .index("by_actor", ["actorId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

import { httpAction } from "./_generated/server";
import { api } from "./_generated/api";

function getTokenFromRequest(request: Request): string | null {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) return auth.slice("Bearer ".length).trim();

  const apiKey = request.headers.get("x-hq-api-token");
  if (apiKey) return apiKey.trim();

  return null;
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export const health = httpAction(async () => {
  return json({ ok: true, service: "schram-industries-hq-mcp" });
});

export const handle = httpAction(async (ctx, request) => {
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const token = getTokenFromRequest(request);
  if (!token) return json({ error: "Missing API token" }, 401);

  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid JSON body" }, 400);
  }

  const { action, args = {} } = body ?? {};

  try {
    switch (action) {
      case "list_companies":
        return json({ ok: true, data: await ctx.runQuery(api.agent.listCompanies, { token }) });
      case "create_company":
        return json({ ok: true, data: await ctx.runMutation(api.agent.createCompany, { token, ...args }) });
      case "list_projects":
        return json({ ok: true, data: await ctx.runQuery(api.agent.listProjects, { token, ...args }) });
      case "create_project":
        return json({ ok: true, data: await ctx.runMutation(api.agent.createProject, { token, ...args }) });
      case "list_tasks":
        return json({ ok: true, data: await ctx.runQuery(api.agent.listTasks, { token, ...args }) });
      case "create_task":
        return json({ ok: true, data: await ctx.runMutation(api.agent.createTask, { token, ...args }) });
      case "update_task_state":
        return json({ ok: true, data: await ctx.runMutation(api.agent.updateTaskState, { token, ...args }) });
      case "recent_activity":
        return json({ ok: true, data: await ctx.runQuery(api.agent.getRecentActivity, { token, ...args }) });
      default:
        return json(
          {
            error: "Unknown action",
            supportedActions: [
              "list_companies",
              "create_company",
              "list_projects",
              "create_project",
              "list_tasks",
              "create_task",
              "update_task_state",
              "recent_activity",
            ],
          },
          400,
        );
    }
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unhandled error" }, 500);
  }
});

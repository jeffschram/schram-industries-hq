import { query } from "./_generated/server";
import { requireUser } from "./permissions";

function clamp(value: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, value));
}

export const homeOverview = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUser(ctx);

    const companies = await ctx.db
      .query("companies")
      .withIndex("by_created_by", (q) => q.eq("createdBy", userId))
      .collect();

    const companyStats = await Promise.all(
      companies.map(async (company) => {
        const projects = await ctx.db
          .query("projects")
          .withIndex("by_company", (q) => q.eq("companyId", company._id))
          .collect();

        const tasksGroups = await Promise.all(
          projects.map((project) =>
            ctx.db
              .query("tasks")
              .withIndex("by_project", (q) => q.eq("projectId", project._id))
              .collect(),
          ),
        );
        const tasks = tasksGroups.flat();

        const strategies = await ctx.db
          .query("strategies")
          .withIndex("by_company", (q) => q.eq("companyId", company._id))
          .collect();

        const kpis = await ctx.db
          .query("kpis")
          .withIndex("by_company", (q) => q.eq("companyId", company._id))
          .collect();

        const completedTasks = tasks.filter((t) => t.state === "done").length;
        const openTasks = tasks.length - completedTasks;
        const taskCompletion = tasks.length === 0 ? 0 : (completedTasks / tasks.length) * 100;

        const onTrackKpis = kpis.filter((k) => k.target <= 0 ? k.current >= 0 : k.current / k.target >= 0.8).length;
        const kpiHealth = kpis.length === 0 ? 0 : (onTrackKpis / kpis.length) * 100;

        const completedStrategies = strategies.filter((s) => s.status === "completed").length;
        const strategyProgress = strategies.length === 0 ? 0 : (completedStrategies / strategies.length) * 100;

        const score = clamp(taskCompletion * 0.45 + kpiHealth * 0.4 + strategyProgress * 0.15);

        return {
          companyId: company._id,
          name: company.name,
          accentColor: company.accentColor,
          score: Math.round(score),
          tasks: { total: tasks.length, open: openTasks, done: completedTasks },
          kpis: { total: kpis.length, onTrack: onTrackKpis },
          strategies: { total: strategies.length, completed: completedStrategies },
        };
      }),
    );

    const totals = companyStats.reduce(
      (acc, c) => {
        acc.tasks += c.tasks.total;
        acc.tasksDone += c.tasks.done;
        acc.kpis += c.kpis.total;
        acc.kpisOnTrack += c.kpis.onTrack;
        acc.strategies += c.strategies.total;
        acc.strategiesCompleted += c.strategies.completed;
        return acc;
      },
      { tasks: 0, tasksDone: 0, kpis: 0, kpisOnTrack: 0, strategies: 0, strategiesCompleted: 0 },
    );

    const executionScore = companyStats.length === 0 ? 0 : Math.round(companyStats.reduce((sum, c) => sum + c.score, 0) / companyStats.length);
    const kpiHealth = totals.kpis === 0 ? 0 : Math.round((totals.kpisOnTrack / totals.kpis) * 100);
    const strategyProgress = totals.strategies === 0 ? 0 : Math.round((totals.strategiesCompleted / totals.strategies) * 100);

    const missions: string[] = [];
    if (totals.kpis > totals.kpisOnTrack) missions.push(`Update ${totals.kpis - totals.kpisOnTrack} off-track KPI${totals.kpis - totals.kpisOnTrack === 1 ? "" : "s"}`);
    if (totals.tasks - totals.tasksDone > 0) missions.push(`Complete ${Math.min(3, totals.tasks - totals.tasksDone)} open task${Math.min(3, totals.tasks - totals.tasksDone) === 1 ? "" : "s"}`);
    if (totals.strategies === 0) missions.push("Create your first strategy");

    return {
      executionScore,
      kpiHealth,
      strategyProgress,
      tasksDone: totals.tasksDone,
      tasksTotal: totals.tasks,
      companyStats: companyStats.sort((a, b) => b.score - a.score),
      missions,
    };
  },
});

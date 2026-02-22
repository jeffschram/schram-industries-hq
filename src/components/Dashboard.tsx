import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
// CompanyList replaced by Home Dashboard overview
import { CreateCompanyModal } from "./CreateCompanyModal";
import { EditCompanyModal } from "./EditCompanyModal";
import { ActivityFeed } from "./ActivityFeed";
import { Id } from "../../convex/_generated/dataModel";
import { getCompanyAccent } from "../lib/companyAccent";
import { SignOutButton } from "../SignOutButton";
import { CreateStrategyModal } from "./CreateStrategyModal";
import { CreateKpiModal } from "./CreateKpiModal";
import { CreateCompanyTaskModal } from "./CreateCompanyTaskModal";
import { toast } from "sonner";

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
    </svg>
  );
}

function ActivityIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 19h16" />
      <path d="M6.5 15.5 10 12l3 2.5 4.5-6" />
      <path d="M17.5 8.5H14" />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 4H5v16h5" />
      <path d="M14 8l5 4-5 4" />
      <path d="M19 12H9" />
    </svg>
  );
}

type ViewMode = "dashboard" | "activity";
type CompanyTab = "overview" | "strategies" | "kpis" | "tasks";

export function Dashboard() {
  const [currentView, setCurrentView] = useState<ViewMode>("dashboard");
  const [selectedCompany, setSelectedCompany] = useState<Id<"companies"> | null>(null);
  const [companyTab, setCompanyTab] = useState<CompanyTab>("overview");
  const [showCreateCompany, setShowCreateCompany] = useState(false);
  const [showEditCompany, setShowEditCompany] = useState(false);
  const [showCreateStrategy, setShowCreateStrategy] = useState(false);
  const [showCreateKpi, setShowCreateKpi] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);

  const updateStrategy = useMutation(api.strategies.update);
  const removeStrategy = useMutation(api.strategies.remove);
  const updateKpi = useMutation(api.kpis.update);
  const removeKpi = useMutation(api.kpis.remove);
  const updateTaskState = useMutation(api.tasks.updateState);

  const companies = useQuery(api.companies.list) || [];
  const homeOverview = useQuery(api.dashboard.homeOverview);
  const activity = useQuery(api.activity.recent, { limit: 20 }) || [];
  const strategies = useQuery(api.strategies.list, selectedCompany ? { companyId: selectedCompany } : "skip") || [];
  const kpis = useQuery(api.kpis.list, selectedCompany ? { companyId: selectedCompany } : "skip") || [];
  const companyTasks = useQuery(api.tasks.listByCompany, selectedCompany ? { companyId: selectedCompany } : "skip") || [];

  const selectedCompanyData = companies.find((c) => c._id === selectedCompany);
  const accentColor = selectedCompanyData ? getCompanyAccent(String(selectedCompanyData._id), selectedCompanyData.accentColor) : "#ffffff";

  const strategyTitleById = new Map(strategies.map((s) => [s._id, s.title]));
  const tasksByState = {
    todo: companyTasks.filter((t) => t.state === "todo"),
    in_progress: companyTasks.filter((t) => t.state === "in_progress"),
    review: companyTasks.filter((t) => t.state === "review"),
    done: companyTasks.filter((t) => t.state === "done"),
  };

  return (
    <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="panel relative flex h-full flex-col overflow-hidden p-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.05),transparent_35%)]" />

        <div className="relative mb-6 border-b border-neutral-800 pb-4">
          <div className="text-2xl font-semibold tracking-tight text-neutral-100">SIHQ</div>
        </div>

        <nav className="relative space-y-2">
          <button
            onClick={() => {
              setCurrentView("dashboard");
              setSelectedCompany(null);
              setCompanyTab("overview");
            }}
            className={`group flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
              currentView === "dashboard" && !selectedCompany
                ? "border-neutral-200 bg-neutral-100 text-black"
                : "border-transparent text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900 hover:text-neutral-100"
            }`}
          >
            <HomeIcon />
            <span>Home</span>
          </button>

          <div className="flex items-center justify-between px-3 pt-2">
            <div className="meta text-[10px] uppercase tracking-[0.18em] text-neutral-500">Companies</div>
            <button
              onClick={() => setShowCreateCompany(true)}
              className="flex h-6 w-6 items-center justify-center rounded-md text-neutral-300 transition hover:bg-neutral-900 hover:text-neutral-100"
              aria-label="Create new company"
              title="New Company"
            >
              <span className="text-sm leading-none">+</span>
            </button>
          </div>

          <div className="max-h-[42vh] space-y-1 overflow-auto pr-1">
            {companies.length === 0 ? (
              <p className="px-3 py-2 text-xs text-neutral-500">No companies yet</p>
            ) : (
              companies.map((company) => {
                const companyAccent = getCompanyAccent(String(company._id), company.accentColor);
                const isActive = currentView === "dashboard" && selectedCompany === company._id;

                return (
                  <button
                    key={company._id}
                    onClick={() => {
                      setCurrentView("dashboard");
                      setSelectedCompany(company._id);
                      setCompanyTab("overview");
                    }}
                    className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
                      isActive
                        ? "border-neutral-200 bg-neutral-100 text-black"
                        : "border-transparent text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900 hover:text-neutral-100"
                    }`}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: companyAccent }} />
                    <span className="truncate">{company.name}</span>
                  </button>
                );
              })
            )}
          </div>
        </nav>

        <div className="relative mt-auto space-y-2 border-t border-neutral-800 pt-4">
          <button
            onClick={() => setCurrentView("activity")}
            className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition ${
              currentView === "activity"
                ? "border-neutral-200 bg-neutral-100 text-black"
                : "border-transparent text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900 hover:text-neutral-100"
            }`}
          >
            <ActivityIcon />
            <span>Recent Activity</span>
          </button>

          <SignOutButton className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm text-neutral-300 transition hover:bg-neutral-900 hover:text-neutral-100">
            <SignOutIcon />
            <span>Sign Out</span>
          </SignOutButton>
        </div>
      </aside>

      <section className="space-y-6">
        {currentView === "activity" ? (
          <ActivityFeed items={activity as any} />
        ) : !selectedCompany || !selectedCompanyData ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <div className="panel p-4"><div className="meta text-xs text-neutral-500">Execution Score</div><div className="mt-2 text-3xl font-semibold">{homeOverview?.executionScore ?? 0}</div></div>
              <div className="panel p-4"><div className="meta text-xs text-neutral-500">KPI Health</div><div className="mt-2 text-3xl font-semibold">{homeOverview?.kpiHealth ?? 0}%</div></div>
              <div className="panel p-4"><div className="meta text-xs text-neutral-500">Strategy Progress</div><div className="mt-2 text-3xl font-semibold">{homeOverview?.strategyProgress ?? 0}%</div></div>
              <div className="panel p-4"><div className="meta text-xs text-neutral-500">Task Throughput</div><div className="mt-2 text-3xl font-semibold">{homeOverview?.tasksDone ?? 0}/{homeOverview?.tasksTotal ?? 0}</div></div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">Company Leaderboard</h3>
                </div>
                {(homeOverview?.companyStats?.length ?? 0) === 0 ? (
                  <div className="panel p-8 text-center text-neutral-400">No companies yet. Create your first company to start the game.</div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {homeOverview?.companyStats.map((company) => (
                      <button
                        key={company.companyId}
                        onClick={() => {
                          setSelectedCompany(company.companyId as Id<"companies">);
                          setCompanyTab("overview");
                        }}
                        className="panel p-4 text-left transition hover:-translate-y-0.5"
                        style={{ borderColor: `${getCompanyAccent(String(company.companyId), company.accentColor)}88` }}
                      >
                        <div className="mb-3 flex items-center justify-between">
                          <div className="text-lg font-semibold text-neutral-100">{company.name}</div>
                          <div className="meta rounded border border-neutral-700 px-2 py-0.5 text-xs text-neutral-300">Score {company.score}</div>
                        </div>
                        <div className="mb-3 h-2 overflow-hidden rounded bg-neutral-800">
                          <div className="h-full" style={{ width: `${company.score}%`, backgroundColor: getCompanyAccent(String(company.companyId), company.accentColor) }} />
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs text-neutral-400">
                          <div>Tasks: {company.tasks.done}/{company.tasks.total}</div>
                          <div>KPIs: {company.kpis.onTrack}/{company.kpis.total}</div>
                          <div>Strategies: {company.strategies.completed}/{company.strategies.total}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="panel p-4">
                  <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-300">Missions</h4>
                  <div className="space-y-2">
                    {(homeOverview?.missions?.length ?? 0) === 0 ? (
                      <p className="text-sm text-neutral-500">All clear. Add a new strategy or KPI to level up.</p>
                    ) : (
                      homeOverview?.missions.map((m, idx) => (
                        <div key={idx} className="rounded-md border border-neutral-800 bg-black/40 px-3 py-2 text-sm text-neutral-200">🎯 {m}</div>
                      ))
                    )}
                  </div>
                </div>
                <div className="panel p-4">
                  <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-300">Gamification</h4>
                  <p className="text-sm text-neutral-400">Earn momentum by closing tasks, improving KPIs, and completing strategies.</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="panel p-5" style={{ borderColor: `${accentColor}88` }}>
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-3xl font-semibold text-neutral-100">{selectedCompanyData.name}</h2>
                  <p className="mt-1 text-neutral-400">{selectedCompanyData.description}</p>
                </div>
                <button onClick={() => setShowEditCompany(true)} className="btn-ghost border border-neutral-700 px-4">
                  Edit Company
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                {(["overview", "strategies", "kpis", "tasks"] as CompanyTab[]).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setCompanyTab(tab)}
                    className={`rounded-md px-3 py-2 text-sm capitalize transition ${
                      companyTab === tab ? "bg-neutral-100 text-black" : "text-neutral-300 hover:bg-neutral-900 hover:text-neutral-100"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            {companyTab === "overview" && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div className="panel p-4"><div className="meta text-xs text-neutral-500">Strategies</div><div className="mt-2 text-2xl font-semibold">{strategies.length}</div></div>
                <div className="panel p-4"><div className="meta text-xs text-neutral-500">KPIs</div><div className="mt-2 text-2xl font-semibold">{kpis.length}</div></div>
                <div className="panel p-4"><div className="meta text-xs text-neutral-500">Open Tasks</div><div className="mt-2 text-2xl font-semibold">{companyTasks.filter((t) => t.state !== "done").length}</div></div>
                <div className="panel p-4"><div className="meta text-xs text-neutral-500">Completed Tasks</div><div className="mt-2 text-2xl font-semibold">{tasksByState.done.length}</div></div>
              </div>
            )}

            {companyTab === "strategies" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">Strategies</h3>
                  <button className="btn-primary" onClick={() => setShowCreateStrategy(true)}>+ New Strategy</button>
                </div>
                {strategies.length === 0 ? (
                  <div className="panel p-8 text-center text-neutral-400">No strategies yet.</div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {strategies.map((s) => (
                      <div key={s._id} className="panel p-4" style={{ borderColor: `${accentColor}66` }}>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <h4 className="font-semibold text-neutral-100">{s.title}</h4>
                          <div className="flex items-center gap-2">
                            <select
                              value={s.status}
                              onChange={async (e) => {
                                try {
                                  await updateStrategy({ id: s._id, status: e.target.value as "active" | "paused" | "completed" });
                                } catch {
                                  toast.error("Failed to update strategy");
                                }
                              }}
                              className="rounded border border-neutral-700 bg-black px-2 py-1 text-xs text-neutral-200"
                            >
                              <option value="active">active</option>
                              <option value="paused">paused</option>
                              <option value="completed">completed</option>
                            </select>
                            <button
                              className="btn-ghost px-2 py-1 text-xs text-red-300"
                              onClick={async () => {
                                try {
                                  await removeStrategy({ id: s._id });
                                  toast.success("Strategy removed");
                                } catch {
                                  toast.error("Failed to remove strategy");
                                }
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        <p className="text-sm text-neutral-400">{s.description}</p>
                        {s.horizon && <p className="meta mt-2 text-xs text-neutral-500">Horizon: {s.horizon}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {companyTab === "kpis" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">KPIs</h3>
                  <button className="btn-primary" onClick={() => setShowCreateKpi(true)}>+ New KPI</button>
                </div>
                {kpis.length === 0 ? (
                  <div className="panel p-8 text-center text-neutral-400">No KPIs yet.</div>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {kpis.map((kpi) => (
                      <div key={kpi._id} className="panel p-4" style={{ borderColor: `${accentColor}66` }}>
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <h4 className="font-semibold text-neutral-100">{kpi.name}</h4>
                          <div className="flex items-center gap-2">
                            <span className="meta text-xs text-neutral-400">{kpi.cadence}</span>
                            <button
                              className="btn-ghost px-2 py-1 text-xs text-red-300"
                              onClick={async () => {
                                try {
                                  await removeKpi({ id: kpi._id });
                                  toast.success("KPI removed");
                                } catch {
                                  toast.error("Failed to remove KPI");
                                }
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                        {kpi.description && <p className="mb-3 text-sm text-neutral-400">{kpi.description}</p>}
                        <div className="mb-2 flex items-center gap-2 text-xs text-neutral-400">
                          <span>Current</span>
                          <input
                            type="number"
                            defaultValue={kpi.current}
                            className="w-20 rounded border border-neutral-700 bg-black px-2 py-1 text-xs text-neutral-200"
                            onBlur={async (e) => {
                              const value = Number(e.target.value);
                              if (Number.isNaN(value) || value === kpi.current) return;
                              try {
                                await updateKpi({ id: kpi._id, current: value });
                              } catch {
                                toast.error("Failed to update KPI");
                              }
                            }}
                          />
                        </div>
                        <div className="text-sm text-neutral-200">{kpi.current}{kpi.unit} / {kpi.target}{kpi.unit}</div>
                        <div className="mt-2 h-2 overflow-hidden rounded bg-neutral-800">
                          <div className="h-full" style={{ width: `${Math.min(100, (kpi.target === 0 ? 0 : (kpi.current / kpi.target) * 100))}%`, backgroundColor: accentColor }} />
                        </div>
                        {kpi.strategyId && <p className="meta mt-2 text-xs text-neutral-500">Strategy: {strategyTitleById.get(kpi.strategyId) ?? "Linked"}</p>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {companyTab === "tasks" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold">Tasks</h3>
                  <button className="btn-primary" onClick={() => setShowCreateTask(true)}>+ New Task</button>
                </div>
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
                  {[
                    { key: "todo", label: "To Do" },
                    { key: "in_progress", label: "In Progress" },
                    { key: "review", label: "Review" },
                    { key: "done", label: "Done" },
                  ].map((col) => (
                    <div key={col.key} className="panel p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="meta text-xs uppercase tracking-wide text-neutral-300">{col.label}</h4>
                        <span className="meta text-xs text-neutral-500">{tasksByState[col.key as keyof typeof tasksByState].length}</span>
                      </div>
                      <div className="space-y-2">
                        {tasksByState[col.key as keyof typeof tasksByState].map((task) => (
                          <div key={task._id} className="rounded-md border border-neutral-800 bg-black/40 p-3">
                            <div className="mb-1 text-sm font-medium text-neutral-100">{task.title}</div>
                            {task.description && <p className="mt-1 line-clamp-2 text-xs text-neutral-400">{task.description}</p>}
                            <div className="mt-2 flex items-center justify-between gap-2">
                              <p className="meta text-[10px] uppercase tracking-wide text-neutral-500">{task.projectName}</p>
                              <select
                                value={task.state}
                                onChange={async (e) => {
                                  try {
                                    await updateTaskState({ id: task._id, state: e.target.value as "todo" | "in_progress" | "review" | "done" });
                                  } catch {
                                    toast.error("Failed to update task state");
                                  }
                                }}
                                className="rounded border border-neutral-700 bg-black px-2 py-1 text-[10px] text-neutral-200"
                              >
                                <option value="todo">todo</option>
                                <option value="in_progress">in progress</option>
                                <option value="review">review</option>
                                <option value="done">done</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {showCreateCompany && <CreateCompanyModal onClose={() => setShowCreateCompany(false)} />}
      {showEditCompany && selectedCompanyData && <EditCompanyModal company={selectedCompanyData} onClose={() => setShowEditCompany(false)} />}
      {showCreateStrategy && selectedCompany && <CreateStrategyModal companyId={selectedCompany} onClose={() => setShowCreateStrategy(false)} />}
      {showCreateKpi && selectedCompany && <CreateKpiModal companyId={selectedCompany} strategies={strategies} onClose={() => setShowCreateKpi(false)} />}
      {showCreateTask && selectedCompany && <CreateCompanyTaskModal companyId={selectedCompany} onClose={() => setShowCreateTask(false)} />}
    </div>
  );
}

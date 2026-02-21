import { Id } from "../../convex/_generated/dataModel";

interface ActivityItem {
  _id: Id<"activityLogs">;
  summary: string;
  source: "user" | "agent" | "system";
  action: "create" | "update" | "delete" | "state_change";
  entityType: "company" | "project" | "task";
  _creationTime: number;
}

interface ActivityFeedProps {
  items: ActivityItem[];
}

const sourceStyles = {
  user: "border-neutral-500 text-neutral-200",
  agent: "border-neutral-300 text-neutral-100",
  system: "border-neutral-700 text-neutral-400",
};

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <section className="panel p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="meta text-sm uppercase tracking-wide text-neutral-300">Recent Activity</h3>
        <span className="meta text-xs text-neutral-500">{items.length} events</span>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-neutral-500">No activity yet.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item._id} className="rounded-md border border-neutral-800 bg-black/40 p-3">
              <div className="mb-1 flex items-center justify-between gap-3">
                <span className={`meta rounded border px-2 py-0.5 text-[10px] uppercase tracking-wide ${sourceStyles[item.source]}`}>
                  {item.source}
                </span>
                <span className="meta text-xs text-neutral-500">{new Date(item._creationTime).toLocaleString()}</span>
              </div>
              <p className="text-sm text-neutral-200">{item.summary}</p>
              <p className="meta mt-1 text-[11px] uppercase tracking-wide text-neutral-500">
                {item.entityType} · {item.action.replace("_", " ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

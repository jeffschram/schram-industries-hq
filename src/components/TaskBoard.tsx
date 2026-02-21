import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface Project {
  _id: Id<"projects">;
  name: string;
  description: string;
}

interface Task {
  _id: Id<"tasks">;
  title: string;
  description?: string;
  state: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  dueDate?: number;
  _creationTime: number;
}

interface TaskBoardProps {
  tasks: Task[];
  project: Project;
  accentColor: string;
  onCreateTask: () => void;
  onBack: () => void;
}

const columns = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "review", title: "Review" },
  { id: "done", title: "Done" },
] as const;

const priorityDots = {
  low: "bg-neutral-500",
  medium: "bg-neutral-300",
  high: "bg-white",
  urgent: "bg-red-300",
};

export function TaskBoard({ tasks, project, accentColor, onCreateTask, onBack }: TaskBoardProps) {
  const updateTaskState = useMutation(api.tasks.updateState);
  const updateTask = useMutation(api.tasks.update);
  const deleteTask = useMutation(api.tasks.remove);

  const handleDragStart = (e: React.DragEvent, taskId: Id<"tasks">) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDrop = async (e: React.DragEvent, newState: Task["state"]) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId") as Id<"tasks">;
    if (taskId) {
      await updateTaskState({ id: taskId, state: newState });
      toast.success("Task moved");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleQuickEdit = async (task: Task) => {
    const nextTitle = window.prompt("Edit task title", task.title);
    if (nextTitle === null) return;

    const trimmed = nextTitle.trim();
    if (!trimmed) {
      toast.error("Task title cannot be empty");
      return;
    }

    const nextDescription = window.prompt("Edit task description (optional)", task.description ?? "");
    if (nextDescription === null) return;

    await updateTask({
      id: task._id,
      title: trimmed,
      description: nextDescription.trim() || undefined,
    });

    toast.success("Task updated");
  };

  const handleDelete = async (task: Task) => {
    const ok = window.confirm(`Delete task \"${task.title}\"?`);
    if (!ok) return;

    await deleteTask({ id: task._id });
    toast.success("Task deleted");
  };

  const formatDate = (timestamp: number) => new Date(timestamp).toLocaleDateString();
  const isOverdue = (dueDate?: number) => (dueDate ? dueDate < Date.now() : false);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <button onClick={onBack} className="btn-ghost">
            ← Back
          </button>
          <div>
            <h2 className="text-3xl font-semibold text-neutral-100">{project.name}</h2>
            <p className="mt-1 text-neutral-400">{project.description}</p>
          </div>
        </div>
        <button onClick={onCreateTask} className="btn-primary" style={{ backgroundColor: accentColor, color: "#ffffff" }}>
          <span>+</span>
          <span>New Task</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {columns.map((column) => {
          const columnTasks = tasks.filter((task) => task.state === column.id);

          return (
            <div key={column.id} className="panel p-4" style={{ borderColor: `${accentColor}66` }} onDrop={(e) => handleDrop(e, column.id)} onDragOver={handleDragOver}>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-semibold text-white">{column.title}</h3>
                <span className="meta rounded-full border px-2 py-1 text-[11px] text-neutral-100" style={{ borderColor: accentColor }}>
                  {columnTasks.length}
                </span>
              </div>

              <div className="space-y-3">
                {columnTasks.map((task) => (
                  <div
                    key={task._id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task._id)}
                    className="rounded-lg border border-neutral-700 bg-neutral-900 p-4 transition-colors hover:border-neutral-500"
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <h4 className="text-sm font-medium text-white">{task.title}</h4>
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleQuickEdit(task)} className="text-xs text-neutral-300 hover:text-white" title="Edit task">
                          Edit
                        </button>
                        <button onClick={() => handleDelete(task)} className="text-xs text-neutral-500 hover:text-red-300" title="Delete task">
                          Delete
                        </button>
                        <span className={`${priorityDots[task.priority]} h-2.5 w-2.5 rounded-full`} title={task.priority}></span>
                      </div>
                    </div>

                    {task.description && <p className="line-clamp-2 mb-3 text-xs text-neutral-400">{task.description}</p>}

                    <div className="meta flex items-center justify-between text-[11px] uppercase tracking-wide">
                      <span className="text-neutral-500">{task.priority}</span>
                      {task.dueDate && <span className={isOverdue(task.dueDate) ? "text-red-300" : "text-neutral-400"}>{formatDate(task.dueDate)}</span>}
                    </div>
                  </div>
                ))}

                {columnTasks.length === 0 && <div className="py-8 text-center text-sm text-neutral-500">No tasks</div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

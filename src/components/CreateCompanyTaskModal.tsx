import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface CreateCompanyTaskModalProps {
  companyId: Id<"companies">;
  onClose: () => void;
}

export function CreateCompanyTaskModal({ companyId, onClose }: CreateCompanyTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [state, setState] = useState<"todo" | "in_progress" | "review" | "done">("todo");
  const [priority, setPriority] = useState<"low" | "medium" | "high" | "urgent">("medium");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createTask = useMutation(api.tasks.createForCompany);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    try {
      await createTask({
        companyId,
        title: title.trim(),
        description: description.trim() || undefined,
        state,
        priority,
      });
      toast.success("Task created");
      onClose();
    } catch {
      toast.error("Failed to create task");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-100">New Task</h2>
          <button onClick={onClose} className="btn-ghost p-1">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="auth-input-field" required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="auth-input-field h-20 resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">State</label>
              <select value={state} onChange={(e) => setState(e.target.value as "todo" | "in_progress" | "review" | "done")} className="auth-input-field">
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as "low" | "medium" | "high" | "urgent")} className="auth-input-field">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center border border-neutral-700 py-2.5">Cancel</button>
            <button type="submit" disabled={isSubmitting || !title.trim()} className="btn-primary flex-1 justify-center disabled:opacity-50">{isSubmitting ? "Creating..." : "Create Task"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface CreateStrategyModalProps {
  companyId: Id<"companies">;
  onClose: () => void;
}

export function CreateStrategyModal({ companyId, onClose }: CreateStrategyModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [horizon, setHorizon] = useState("Quarter");
  const [status, setStatus] = useState<"active" | "paused" | "completed">("active");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createStrategy = useMutation(api.strategies.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    setIsSubmitting(true);
    try {
      await createStrategy({
        companyId,
        title: title.trim(),
        description: description.trim(),
        horizon: horizon.trim() || undefined,
        status,
      });
      toast.success("Strategy created");
      onClose();
    } catch {
      toast.error("Failed to create strategy");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-100">New Strategy</h2>
          <button onClick={onClose} className="btn-ghost p-1">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Title *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="auth-input-field" required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Description *</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="auth-input-field h-24 resize-none" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Horizon</label>
              <input value={horizon} onChange={(e) => setHorizon(e.target.value)} className="auth-input-field" placeholder="Quarter" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as "active" | "paused" | "completed")} className="auth-input-field">
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center border border-neutral-700 py-2.5">Cancel</button>
            <button type="submit" disabled={isSubmitting || !title.trim() || !description.trim()} className="btn-primary flex-1 justify-center disabled:opacity-50">
              {isSubmitting ? "Creating..." : "Create Strategy"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

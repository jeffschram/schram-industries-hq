import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";

interface StrategyOption {
  _id: Id<"strategies">;
  title: string;
}

interface CreateKpiModalProps {
  companyId: Id<"companies">;
  strategies: StrategyOption[];
  onClose: () => void;
}

export function CreateKpiModal({ companyId, strategies, onClose }: CreateKpiModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [strategyId, setStrategyId] = useState<string>("");
  const [unit, setUnit] = useState("%");
  const [cadence, setCadence] = useState<"weekly" | "monthly" | "quarterly">("monthly");
  const [target, setTarget] = useState("0");
  const [current, setCurrent] = useState("0");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createKpi = useMutation(api.kpis.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      await createKpi({
        companyId,
        strategyId: strategyId ? (strategyId as Id<"strategies">) : undefined,
        name: name.trim(),
        description: description.trim() || undefined,
        unit: unit.trim() || "%",
        cadence,
        target: Number(target) || 0,
        current: Number(current) || 0,
      });
      toast.success("KPI created");
      onClose();
    } catch {
      toast.error("Failed to create KPI");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-100">New KPI</h2>
          <button onClick={onClose} className="btn-ghost p-1">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">KPI Name *</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="auth-input-field" required />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="auth-input-field h-20 resize-none" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Strategy</label>
            <select value={strategyId} onChange={(e) => setStrategyId(e.target.value)} className="auth-input-field">
              <option value="">Unlinked</option>
              {strategies.map((s) => (
                <option key={s._id} value={s._id}>{s.title}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Current</label>
              <input type="number" value={current} onChange={(e) => setCurrent(e.target.value)} className="auth-input-field" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Target</label>
              <input type="number" value={target} onChange={(e) => setTarget(e.target.value)} className="auth-input-field" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Unit</label>
              <input value={unit} onChange={(e) => setUnit(e.target.value)} className="auth-input-field" placeholder="%" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Cadence</label>
              <select value={cadence} onChange={(e) => setCadence(e.target.value as "weekly" | "monthly" | "quarterly")} className="auth-input-field">
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
              </select>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center border border-neutral-700 py-2.5">Cancel</button>
            <button type="submit" disabled={isSubmitting || !name.trim()} className="btn-primary flex-1 justify-center disabled:opacity-50">
              {isSubmitting ? "Creating..." : "Create KPI"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";
import { toast } from "sonner";
import { COMPANY_ACCENT_PALETTE } from "../lib/companyAccent";

interface EditCompanyModalProps {
  company: {
    _id: Id<"companies">;
    name: string;
    url?: string;
    description: string;
    goals: string[];
    accentColor?: string;
  };
  onClose: () => void;
}

export function EditCompanyModal({ company, onClose }: EditCompanyModalProps) {
  const [name, setName] = useState(company.name);
  const [url, setUrl] = useState(company.url ?? "");
  const [description, setDescription] = useState(company.description);
  const [goals, setGoals] = useState<string[]>(company.goals.length > 0 ? company.goals : [""]);
  const [accentColor, setAccentColor] = useState<string>(company.accentColor ?? COMPANY_ACCENT_PALETTE[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateCompany = useMutation(api.companies.update);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) return;

    setIsSubmitting(true);
    try {
      const filteredGoals = goals.filter((goal) => goal.trim() !== "");
      await updateCompany({
        id: company._id,
        name: name.trim(),
        url: url.trim() || undefined,
        description: description.trim(),
        goals: filteredGoals,
        accentColor,
      });
      toast.success("Company updated");
      onClose();
    } catch {
      toast.error("Failed to update company");
    } finally {
      setIsSubmitting(false);
    }
  };

  const addGoal = () => setGoals([...goals, ""]);

  const updateGoal = (index: number, value: string) => {
    const next = [...goals];
    next[index] = value;
    setGoals(next);
  };

  const removeGoal = (index: number) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="panel w-full max-w-md p-6">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-neutral-100">Edit Company</h2>
          <button onClick={onClose} className="btn-ghost p-1">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Company Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="auth-input-field" required />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Website URL</label>
            <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} className="auth-input-field" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Description *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="auth-input-field h-24 resize-none"
              required
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Accent Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded border border-neutral-700 bg-transparent"
              />
              <div className="flex flex-wrap gap-2">
                {COMPANY_ACCENT_PALETTE.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setAccentColor(color)}
                    className={`h-5 w-5 rounded-full border ${accentColor === color ? "border-neutral-100" : "border-neutral-700"}`}
                    style={{ backgroundColor: color }}
                    aria-label={`Use accent ${color}`}
                    title={color}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-neutral-300">Goals</label>
            <div className="space-y-2">
              {goals.map((goal, index) => (
                <div key={index} className="flex space-x-2">
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => updateGoal(index, e.target.value)}
                    className="auth-input-field flex-1"
                    placeholder="Enter a goal..."
                  />
                  {goals.length > 1 && (
                    <button type="button" onClick={() => removeGoal(index)} className="btn-ghost px-2 text-neutral-500 hover:text-red-300">
                      ✕
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addGoal} className="meta text-xs uppercase tracking-wide text-neutral-300 hover:text-white">
                + Add Goal
              </button>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 justify-center border border-neutral-700 py-2.5">
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting || !name.trim() || !description.trim()} className="btn-primary flex-1 justify-center disabled:cursor-not-allowed disabled:opacity-50">
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

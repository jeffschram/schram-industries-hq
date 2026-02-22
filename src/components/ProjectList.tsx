import { Id } from "../../convex/_generated/dataModel";

interface Company {
  _id: Id<"companies">;
  name: string;
  url?: string;
  description: string;
  goals: string[];
  accentColor?: string;
}

interface Project {
  _id: Id<"projects">;
  name: string;
  url?: string;
  description: string;
  goals: string[];
  _creationTime: number;
}

interface ProjectListProps {
  projects: Project[];
  company: Company;
  accentColor: string;
  onSelectProject: (id: Id<"projects">) => void;
  onCreateProject: () => void;
  onEditCompany: () => void;
  onBack: () => void;
}

export function ProjectList({ projects, company, accentColor, onSelectProject, onCreateProject, onEditCompany }: ProjectListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div>
            <h2 className="text-3xl font-semibold text-neutral-100">{company.name} Projects</h2>
            <p className="mt-1 text-neutral-400">{company.description}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={onEditCompany} className="btn-ghost border border-neutral-700 px-4" title="Edit company details">
            Edit Company
          </button>
          <button onClick={onCreateProject} className="btn-primary" style={{ backgroundColor: accentColor, color: "#ffffff" }}>
            <span>+</span>
            <span>New Project</span>
          </button>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="panel py-14 text-center" style={{ borderColor: `${accentColor}88` }}>
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900">
            <span className="text-2xl">📁</span>
          </div>
          <h3 className="mb-2 text-lg font-medium">No projects yet</h3>
          <p className="mb-4 text-neutral-400">Create your first project for {company.name}</p>
          <button onClick={onCreateProject} className="btn-primary px-6" style={{ backgroundColor: accentColor, color: "#ffffff" }}>
            Create Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div
              key={project._id}
              onClick={() => onSelectProject(project._id)}
              className="panel cursor-pointer p-6 transition-all hover:-translate-y-0.5"
              style={{ borderColor: `${accentColor}88` }}
            >
              <div className="mb-4 flex items-start justify-between">
                <h3 className="text-lg font-semibold text-neutral-100">{project.name}</h3>
                {project.url && (
                  <span className="meta rounded border px-2 py-1 text-[10px]" style={{ borderColor: accentColor, color: "#ffffff", backgroundColor: accentColor }}>
                    WEB
                  </span>
                )}
              </div>

              <p className="line-clamp-2 mb-4 text-sm text-neutral-400">{project.description}</p>

              {project.goals.length > 0 && (
                <div className="space-y-2">
                  <span className="meta text-[11px] uppercase tracking-wide text-neutral-500">Goals</span>
                  <div className="space-y-1">
                    {project.goals.slice(0, 2).map((goal, index) => (
                      <div key={index} className="flex items-center space-x-2 text-sm text-neutral-300">
                        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                        <span className="truncate">{goal}</span>
                      </div>
                    ))}
                    {project.goals.length > 2 && <div className="meta text-[11px] text-neutral-500">+{project.goals.length - 2} more</div>}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

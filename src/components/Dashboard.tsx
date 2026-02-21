import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { CompanyList } from "./CompanyList";
import { ProjectList } from "./ProjectList";
import { TaskBoard } from "./TaskBoard";
import { CreateCompanyModal } from "./CreateCompanyModal";
import { CreateProjectModal } from "./CreateProjectModal";
import { CreateTaskModal } from "./CreateTaskModal";
import { ActivityFeed } from "./ActivityFeed";
import { Id } from "../../convex/_generated/dataModel";
import { getCompanyAccent } from "../lib/companyAccent";

export function Dashboard() {
  const [selectedCompany, setSelectedCompany] = useState<Id<"companies"> | null>(null);
  const [selectedProject, setSelectedProject] = useState<Id<"projects"> | null>(null);
  const [showCreateCompany, setShowCreateCompany] = useState(false);
  const [showCreateProject, setShowCreateProject] = useState(false);
  const [showCreateTask, setShowCreateTask] = useState(false);

  const companies = useQuery(api.companies.list) || [];
  const projects = useQuery(api.projects.list, selectedCompany ? { companyId: selectedCompany } : {}) || [];
  const tasks = useQuery(api.tasks.list, selectedProject ? { projectId: selectedProject } : {}) || [];
  const activity = useQuery(api.activity.recent, { limit: 20 }) || [];

  const selectedCompanyData = companies.find((c) => c._id === selectedCompany);
  const selectedProjectData = projects.find((p) => p._id === selectedProject);
  const accentColor = selectedCompanyData ? getCompanyAccent(String(selectedCompanyData._id)) : "#ffffff";

  return (
    <div className="space-y-8">
      <nav className="meta flex items-center space-x-2 text-xs uppercase tracking-wide text-neutral-400">
        <button
          onClick={() => {
            setSelectedCompany(null);
            setSelectedProject(null);
          }}
          className="btn-ghost px-1 py-0 text-xs uppercase tracking-wide"
        >
          Dashboard
        </button>
        {selectedCompanyData && (
          <>
            <span>/</span>
            <button
              onClick={() => setSelectedProject(null)}
              className="btn-ghost px-1 py-0 text-xs uppercase tracking-wide text-neutral-100"
              style={{ borderBottom: `1px solid ${accentColor}` }}
            >
              {selectedCompanyData.name}
            </button>
          </>
        )}
        {selectedProjectData && (
          <>
            <span>/</span>
            <span className="text-neutral-200">{selectedProjectData.name}</span>
          </>
        )}
      </nav>

      {!selectedCompany ? (
        <CompanyList
          companies={companies}
          onSelectCompany={setSelectedCompany}
          onCreateCompany={() => setShowCreateCompany(true)}
        />
      ) : !selectedProject ? (
        <ProjectList
          projects={projects}
          company={selectedCompanyData!}
          accentColor={accentColor}
          onSelectProject={setSelectedProject}
          onCreateProject={() => setShowCreateProject(true)}
          onBack={() => setSelectedCompany(null)}
        />
      ) : (
        <TaskBoard
          tasks={tasks}
          project={selectedProjectData!}
          accentColor={accentColor}
          onCreateTask={() => setShowCreateTask(true)}
          onBack={() => setSelectedProject(null)}
        />
      )}

      <ActivityFeed items={activity as any} />

      {showCreateCompany && <CreateCompanyModal onClose={() => setShowCreateCompany(false)} />}

      {showCreateProject && selectedCompany && (
        <CreateProjectModal companyId={selectedCompany} accentColor={accentColor} onClose={() => setShowCreateProject(false)} />
      )}

      {showCreateTask && selectedProject && (
        <CreateTaskModal projectId={selectedProject} accentColor={accentColor} onClose={() => setShowCreateTask(false)} />
      )}
    </div>
  );
}

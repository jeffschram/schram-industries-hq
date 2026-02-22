import { Id } from "../../convex/_generated/dataModel";
import { getCompanyAccent } from "../lib/companyAccent";

interface Company {
  _id: Id<"companies">;
  name: string;
  url?: string;
  description: string;
  goals: string[];
  accentColor?: string;
  _creationTime: number;
}

interface CompanyListProps {
  companies: Company[];
  onSelectCompany: (id: Id<"companies">) => void;
  onCreateCompany: () => void;
}

export function CompanyList({ companies, onSelectCompany, onCreateCompany }: CompanyListProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-semibold text-neutral-100">Companies</h2>
          <p className="mt-1 text-neutral-400">Manage your business entities</p>
        </div>
        <button onClick={onCreateCompany} className="btn-primary">
          <span>+</span>
          <span>New Company</span>
        </button>
      </div>

      {companies.length === 0 ? (
        <div className="panel py-14 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-neutral-700 bg-neutral-900">
            <span className="text-2xl">🏢</span>
          </div>
          <h3 className="mb-2 text-lg font-medium text-neutral-100">No companies yet</h3>
          <p className="mb-4 text-neutral-400">Create your first company to get started</p>
          <button onClick={onCreateCompany} className="btn-primary px-6">
            Create Company
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => {
            const accentColor = getCompanyAccent(String(company._id), company.accentColor);

            return (
              <div
                key={company._id}
                onClick={() => onSelectCompany(company._id)}
                className="panel cursor-pointer p-6 transition-all hover:-translate-y-0.5"
                style={{ borderColor: `${accentColor}88` }}
              >
                <div className="mb-4 flex items-start justify-between">
                  <h3 className="text-lg font-semibold text-neutral-100">{company.name}</h3>
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                    {company.url && (
                      <span className="meta rounded border px-2 py-1 text-[10px] text-neutral-100" style={{ borderColor: accentColor, backgroundColor: accentColor }}>
                        WEB
                      </span>
                    )}
                  </div>
                </div>

                <p className="line-clamp-2 mb-4 text-sm text-neutral-400">{company.description}</p>

                {company.goals.length > 0 && (
                  <div className="space-y-2">
                    <span className="meta text-[11px] uppercase tracking-wide text-neutral-500">Goals</span>
                    <div className="space-y-1">
                      {company.goals.slice(0, 2).map((goal, index) => (
                        <div key={index} className="flex items-center space-x-2 text-sm text-neutral-300">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: accentColor }}></span>
                          <span className="truncate">{goal}</span>
                        </div>
                      ))}
                      {company.goals.length > 2 && <div className="meta text-[11px] text-neutral-500">+{company.goals.length - 2} more</div>}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

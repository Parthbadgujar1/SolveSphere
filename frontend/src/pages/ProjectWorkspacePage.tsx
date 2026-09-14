import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProjectSummary {
  id: string;
  title: string;
  stage: string;
  progress_percentage: number;
  is_delayed: boolean;
  deployed_at: string | null;
  is_demo: boolean;
}

interface WorkspaceData {
  project: {
    id: string;
    title: string;
    stage: string;
    progress_percentage: number;
    is_delayed: boolean;
    deployed_at: string | null;
    is_demo: boolean;
  };
  challenge: {
    public_code: string;
    title: string;
    domain: string;
    sub_domain: string;
    district: string;
    status: string;
  } | null;
  milestones: Array<{
    id: string;
    title: string;
    sequence_order: number;
    status: string;
    completion_percentage: number;
    due_date: string | null;
    completed_at: string | null;
  }>;
  partnerships: Array<{
    id: string;
    funding_amount_inr: number;
    contribution_types: string[];
    status: string;
    description: string;
    is_demo: boolean;
  }>;
  impact: {
    people_reached: number;
    incident_reduction_percentage: number;
    time_saved_hours_per_month: number;
    cost_saved_inr: number;
    measurement_source: string;
    measurement_date: string | null;
    verification_status: string;
    responsible_organization: string | null;
    methodology_note: string | null;
    is_demo: boolean;
  } | null;
  access: 'full' | 'public';
}

export const ProjectWorkspacePage: React.FC = () => {
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { id } = useParams<{ id: string }>();
  const { token, authFetch } = useAuth();

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const load = async () => {
      try {
        let data;
        if (id) {
          try {
            data = await authFetch(`/v1/projects/${id}`);
          } catch (e) {
            data = null;
          }
        }
        if (!data) {
          const projs = (await authFetch('/v1/projects')) as ProjectSummary[];
          if (!Array.isArray(projs) || projs.length === 0) {
            throw new Error('No projects found');
          }
          data = (await authFetch(`/v1/projects/${projs[0].id}`)) as WorkspaceData;
        }
        if (!cancelled) {
          setWorkspace(data);
          setLoading(false);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || 'Failed to load project workspace');
          setLoading(false);
        }
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [id, token, authFetch]);

  if (!token) return <div className="gov-container text-center py-8 text-gov-gray-500">Please select a role to view the project workspace...</div>;
  if (loading) return <div className="gov-container text-center py-8 text-gov-gray-500">Loading Project Workspace...</div>;
  if (error) return <div className="gov-container"><div className="gov-alert gov-alert-error">{error}</div></div>;
  if (!workspace) return <div className="gov-container text-center py-8 text-gov-gray-500">No project workspace available.</div>;

  const proj = workspace.project;
  const ch = workspace.challenge;
  const milestones = workspace.milestones || [];
  const impact = workspace.impact;
  const partnerships = workspace.partnerships || [];
  const isInternal = workspace.access !== 'public';

  const stages = ['PROPOSED', 'APPROVED', 'ACTIVE', 'PROTOTYPE', 'PILOT', 'VALIDATION', 'DEPLOYED', 'CLOSED'];

  return (
    <div className="gov-container">
      {/* Header */}
      <header className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-gov-gray-200">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="gov-badge gov-badge-info">{ch?.public_code || 'SS-1042'}</span>
              <span className="gov-badge gov-badge-info">{ch?.domain || ''}</span>
              <span className={`gov-badge ${proj?.stage === 'DEPLOYED' ? 'gov-badge-success' : 'gov-badge-primary'}`}>
                {proj?.stage || ''}
              </span>
            </div>
            <h1 className="gov-page-title text-2xl">{proj?.title || 'Project Workspace'}</h1>
            <p className="gov-page-subtitle">Multi-Stakeholder Innovation Workspace (Government + University + Industry)</p>
          </div>
          <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200 text-center shrink-0">
            <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Overall Progress</p>
            <p className="text-3xl font-bold text-gov-saffron mt-1">{proj?.progress_percentage || 0}%</p>
          </div>
        </div>

        {/* Stage Pipeline */}
        <div className="mb-4">
          <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider mb-2">Project Lifecycle Stage Pipeline</p>
          <div className="flex flex-wrap items-center gap-1 text-xs font-medium">
            {stages.map((stg, idx) => (
              <span
                key={stg}
                className={`px-2 py-1 rounded transition ${
                  proj.stage === stg
                    ? 'bg-gov-saffron text-gov-navy font-bold'
                    : 'bg-gov-gray-100 text-gov-gray-600'
                }`}
              >
                {idx + 1}. {stg}
              </span>
            ))}
          </div>
        </div>
      </header>

      {/* Stakeholder Summary */}
      <section className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4" aria-labelledby="stakeholders-heading">
        <h2 id="stakeholders-heading" className="sr-only">Stakeholder Summary</h2>
        <article className="gov-card">
          <div className="gov-card-body">
            <div className="flex items-center gap-2 text-gov-blue mb-2"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg><strong>Government Sponsor</strong></div>
            <p className="text-sm font-medium text-gov-navy">Dept. of Urban Infrastructure</p>
            <p className="text-xs text-gov-gray-500">Verified & Approved SLA Workflow</p>
          </div>
        </article>
        <article className="gov-card">
          <div className="gov-card-body">
            <div className="flex items-center gap-2 text-gov-green mb-2"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg><strong>University R&D Team</strong></div>
            <p className="text-sm font-medium text-gov-navy">ABC Institute of Technology</p>
            <p className="text-xs text-gov-gray-500">Faculty Mentor + Student Team</p>
          </div>
        </article>
        <article className="gov-card">
          <div className="gov-card-body">
            <div className="flex items-center gap-2 text-amber-600 mb-2"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 17h8"/><path d="M12 11v6"/></svg><strong>Industry Partner</strong></div>
            <p className="text-sm font-medium text-gov-navy">SmartCity Technologies Ltd</p>
            <p className="text-xs text-gov-gray-500">Funding + IoT Hardware + Mentorship</p>
          </div>
        </article>
      </section>

      {/* Milestones */}
      <section className="mb-6" aria-labelledby="milestones-heading">
        <h2 id="milestones-heading" className="gov-page-title text-xl mb-4">Project Milestones & Deliverables</h2>
        <div className="gov-card overflow-hidden">
          <table className="gov-table">
            <thead>
              <tr>
                <th style={{width: '60px'}}>#</th>
                <th>Milestone</th>
                <th style={{width: '140px'}}>Status</th>
                <th style={{width: '120px'}}>Progress</th>
                <th style={{width: '140px'}}>Due Date</th>
                <th style={{width: '140px'}}>Completed</th>
              </tr>
            </thead>
            <tbody>
              {milestones.map((m) => (
                <tr key={m.id}>
                  <td className="font-bold text-gov-gray-600">{m.sequence_order}</td>
                  <td>{m.title}</td>
                  <td>
                    <span className={`gov-badge ${m.status === 'COMPLETED' ? 'gov-badge-success' : m.status === 'IN_PROGRESS' ? 'gov-badge-primary' : m.status === 'APPROVED' ? 'gov-badge-success' : 'gov-badge-info'}`}>
                      {m.status}
                    </span>
                  </td>
                  <td>
                    <div className="w-32 bg-gov-gray-200 rounded-full h-2">
                      <div className="bg-gov-saffron h-2 rounded-full" style={{width: `${m.completion_percentage}%`}}></div>
                    </div>
                    <span className="text-xs text-gov-gray-600 ml-2">{m.completion_percentage}%</span>
                  </td>
                  <td className="text-sm text-gov-gray-600">{m.due_date ? new Date(m.due_date).toLocaleDateString() : '—'}</td>
                  <td className="text-sm text-gov-gray-600">{m.completed_at ? new Date(m.completed_at).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Impact Outcomes */}
      <section className="mb-6" aria-labelledby="impact-heading">
        <h2 id="impact-heading" className="gov-page-title text-xl mb-4 flex items-center justify-between">
          Measurable Impact Outcomes
          {impact && (
            <span className="gov-badge gov-badge-primary text-xs">
              Source: {impact.measurement_source}
              {impact.measurement_date && ` • ${new Date(impact.measurement_date).toLocaleDateString()}`}
            </span>
          )}
        </h2>

        {impact ? (
          <div className="gov-card">
            <div className="gov-card-body">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200 text-center">
                  <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">People Reached</p>
                  <p className="text-2xl font-bold text-gov-saffron mt-1">{impact.people_reached?.toLocaleString() || 0}</p>
                </div>
                <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200 text-center">
                  <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Incident Reduction</p>
                  <p className="text-2xl font-bold text-gov-green mt-1">{impact.incident_reduction_percentage?.toFixed(1) || 0}%</p>
                </div>
                <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200 text-center">
                  <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Hours Saved / Month</p>
                  <p className="text-2xl font-bold text-amber-600 mt-1">{impact.time_saved_hours_per_month?.toLocaleString() || 0}</p>
                </div>
                <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200 text-center">
                  <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Cost Saved (INR)</p>
                  <p className="text-2xl font-bold text-gov-blue mt-1">₹{(impact.cost_saved_inr || 0).toLocaleString()}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-gov-gray-200 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div><p className="text-gov-gray-600">Verification Status</p><p className="font-medium text-gov-navy">{impact.verification_status}</p></div>
                <div><p className="text-gov-gray-600">Measurement Date</p><p className="font-medium text-gov-navy">{impact.measurement_date ? new Date(impact.measurement_date).toLocaleDateString() : 'Not recorded'}</p></div>
                <div><p className="text-gov-gray-600">Responsible Org</p><p className="font-medium text-gov-navy">{impact.responsible_organization || 'Not specified'}</p></div>
                <div><p className="text-gov-gray-600">Data Type</p><p className="font-medium text-gov-navy">{impact.is_demo ? 'DEMO DATA' : 'MEASURED DATA'}</p></div>
              </div>
            </div>
          </div>
        ) : (
          <div className="gov-card">
            <div className="gov-card-body text-center text-gov-gray-500 py-8">
              <p>No measured impact outcomes recorded yet.</p>
              {isInternal && <p className="text-sm mt-2">Use the API to submit measured impact data with source attribution.</p>}
            </div>
          </div>
        )}

        {!isInternal && (
          <div className="mt-4 p-4 bg-gov-gray-50 rounded border border-gov-gray-200 text-sm text-gov-gray-600">
            <strong>Public View:</strong> Internal partnership & funding details are restricted to authorized stakeholders.
          </div>
        )}
      </section>

      {/* Partnerships (Internal only) */}
      {isInternal && partnerships.length > 0 && (
        <section className="mb-6" aria-labelledby="partnerships-heading">
          <h2 id="partnerships-heading" className="gov-page-title text-xl mb-4">Industry Partnerships</h2>
          <div className="gov-card overflow-hidden">
            <table className="gov-table">
              <thead>
                <tr>
                  <th style={{width: '100px'}}>ID</th>
                  <th>Funding (INR)</th>
                  <th>Contributions</th>
                  <th style={{width: '120px'}}>Status</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {partnerships.map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono text-xs">{p.id.slice(0, 8)}...</td>
                    <td>₹{p.funding_amount_inr.toLocaleString()}</td>
                    <td>{p.contribution_types?.join(', ') || '—'}</td>
                    <td>
                      <span className={`gov-badge ${p.status === 'ACCEPTED' ? 'gov-badge-success' : p.status === 'PENDING' ? 'gov-badge-warning' : 'gov-badge-danger'}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="text-sm text-gov-gray-600">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
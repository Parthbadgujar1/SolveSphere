import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface ProjectItem {
  project_id: string;
  title: string;
  stage: string;
  progress_percentage: number;
  is_demo: boolean;
}

export const IndustryDashboard: React.FC = () => {
  const [opps, setOpps] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [submittedIds, setSubmittedIds] = useState<Set<string>>(new Set());
  const { authFetch } = useAuth();

  useEffect(() => {
    authFetch('/industry/opportunities')
      .then((data) => {
        setOpps(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [authFetch]);

  const handleOfferPartnership = async (projectId: string) => {
    setSubmitting(projectId);
    try {
      const data = await authFetch('/industry/partnerships', {
        method: 'POST',
        body: JSON.stringify({
          project_id: projectId,
          contribution_types: ['MENTORSHIP', 'FUNDING', 'PROTOTYPING', 'PILOT'],
          funding_amount_inr: 150000.0,
          description: 'Provided IoT hardware sensors, telemetry gateway, and technical field mentorship.'
        })
      });
      setSubmittedIds(prev => new Set([...prev, projectId]));
      alert(data.message);
    } catch (e: any) {
      alert(`Partnership offer failed: ${e?.message || 'Unknown error'}`);
    } finally {
      setSubmitting(null);
    }
  };

  return (
    <div className="gov-container">
      <header className="mb-6">
        <h1 className="gov-page-title">Industry & CSR Partnership Portal</h1>
        <p className="gov-page-subtitle">Support verified university-lead innovation projects through mentorship, funding, hardware, and deployment scaling.</p>
      </header>

      {loading ? (
        <div className="gov-card"><div className="gov-card-body text-center text-gov-gray-500 py-8">Loading partnership opportunities...</div></div>
      ) : opps.length === 0 ? (
        <div className="gov-card"><div className="gov-card-body text-center text-gov-gray-500 py-8">No active partnership opportunities at this time.</div></div>
      ) : (
        <div className="space-y-4">
          {opps.map((proj) => (
            <article key={proj.project_id} className="gov-card">
              <div className="gov-card-body">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="gov-badge gov-badge-info">{proj.stage}</span>
                      {proj.is_demo && <span className="gov-badge gov-badge-warning">DEMO</span>}
                    </div>
                    <h3 className="text-lg font-bold text-gov-navy">{proj.title}</h3>
                    <p className="text-sm text-gov-gray-600 mt-1">Progress: {proj.progress_percentage}% complete</p>
                    <div className="w-full bg-gov-gray-200 rounded-full h-2 mt-2">
                      <div className="bg-gov-saffron h-2 rounded-full" style={{width: `${proj.progress_percentage}%`}}></div>
                    </div>
                  </div>
                  <div className="shrink-0">
                    <button
                      onClick={() => handleOfferPartnership(proj.project_id)}
                      disabled={submitting === proj.project_id || submittedIds.has(proj.project_id)}
                      className={`btn-gov ${submittedIds.has(proj.project_id) ? 'btn-gov-outline' : 'btn-gov-primary'} w-full md:w-auto`}
                    >
                      {submitting === proj.project_id 
                        ? 'Submitting...' 
                        : submittedIds.has(proj.project_id) 
                        ? 'Offer Submitted' 
                        : 'Submit Partnership Offer (₹1.5 Lakh + IoT Support)'}
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
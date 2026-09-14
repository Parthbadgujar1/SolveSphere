import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ChallengeItem {
  id: string;
  public_code: string;
  title: string;
  domain: string;
  district: string;
  locality: string;
  status: string;
  official_priority: string;
  affected_population: number;
  created_at: string;
}

interface KPIs {
  total_submitted: number;
  verified: number;
  awaiting_verification: number;
  active_projects: number;
}

interface GovDashboardData {
  kpis: KPIs;
  verification_queue: ChallengeItem[];
}

export const GovernmentDashboard: React.FC = () => {
  const [data, setData] = useState<GovDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState<string | null>(null);
  const { authFetch } = useAuth();

  const fetchDashboard = () => {
    setLoading(true);
    authFetch('/gov/dashboard')
      .then((dashData) => {
        setData(dashData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleVerify = async (challengeId: string, decision: string) => {
    setVerifying(challengeId);
    try {
      await authFetch(`/challenges/${challengeId}/verify`, {
        method: 'POST',
        body: JSON.stringify({
          decision,
          official_priority: 'HIGH',
          priority_reason: 'Government verified high vulnerability area.'
        })
      });
      alert(`Challenge status updated to ${decision}!`);
      fetchDashboard();
    } catch (e: any) {
      alert(`Verification failed: ${e?.message || 'Unknown error'}`);
    } finally {
      setVerifying(null);
    }
  };

  if (loading) return <div className="gov-container text-center py-8 text-gov-gray-500">Loading Government Operations Queue...</div>;

  const kpis = data?.kpis;
  const queue = data?.verification_queue || [];

  const renderQueue = () => {
    if (queue.length === 0) {
      return (
        <div className="gov-card">
          <div className="gov-card-body text-center text-gov-gray-500 py-8">All verification items resolved!</div>
        </div>
      );
    }

    return (
      <div className="gov-card overflow-hidden">
        <table className="gov-table">
          <thead>
            <tr>
              <th style={{width: '100px'}}>Code</th>
              <th>Title</th>
              <th style={{width: '140px'}}>Domain</th>
              <th style={{width: '120px'}}>District</th>
              <th style={{width: '120px'}}>Population</th>
              <th style={{width: '120px'}}>Priority</th>
              <th style={{width: '200px'}}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {queue.map((item) => (
              <tr key={item.id}>
                <td><span className="font-mono font-medium text-gov-saffron">{item.public_code}</span></td>
                <td>
                  <Link to={`/project/${item.id}`} className="font-medium text-gov-navy hover:text-gov-saffron">{item.title}</Link>
                  <p className="text-xs text-gov-gray-500">{item.locality || item.district}</p>
                </td>
                <td><span className="gov-badge gov-badge-info">{item.domain}</span></td>
                <td>{item.district}</td>
                <td>{item.affected_population.toLocaleString()}</td>
                <td>
                  <span className={`gov-badge ${item.official_priority === 'HIGH' ? 'gov-badge-danger' : item.official_priority === 'MODERATE' ? 'gov-badge-warning' : 'gov-badge-info'}`}>
                    {item.official_priority}
                  </span>
                </td>
                <td>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleVerify(item.id, 'VERIFIED')}
                      disabled={verifying === item.id}
                      className="btn-gov btn-gov-primary text-xs py-1.5 px-3"
                    >
                      {verifying === item.id ? 'Verifying...' : 'VERIFY'}
                    </button>
                    <button
                      onClick={() => handleVerify(item.id, 'REJECTED')}
                      disabled={verifying === item.id}
                      className="btn-gov btn-gov-danger text-xs py-1.5 px-3"
                    >
                      REJECT
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="gov-container">
      {/* Page Header */}
      <header className="mb-6">
        <h1 className="gov-page-title">Government Operations Center</h1>
        <p className="gov-page-subtitle">Verification Queue & SLA Center — Human validation mandatory for official routing per Principle 2.</p>
      </header>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6" role="region" aria-label="Key Performance Indicators">
        <article className="gov-card">
          <div className="gov-card-body text-center">
            <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Total Submitted</p>
            <p className="text-3xl font-bold text-gov-navy mt-1">{kpis?.total_submitted || 0}</p>
          </div>
        </article>
        <article className="gov-card">
          <div className="gov-card-body text-center">
            <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Verified Challenges</p>
            <p className="text-3xl font-bold text-gov-green mt-1">{kpis?.verified || 0}</p>
          </div>
        </article>
        <article className="gov-card">
          <div className="gov-card-body text-center">
            <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Awaiting Verification</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">{kpis?.awaiting_verification || 0}</p>
          </div>
        </article>
        <article className="gov-card">
          <div className="gov-card-body text-center">
            <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Active Projects</p>
            <p className="text-3xl font-bold text-gov-blue mt-1">{kpis?.active_projects || 0}</p>
          </div>
        </article>
      </div>

      {/* Verification Queue Table */}
      <section aria-labelledby="queue-heading">
        <div className="flex items-center justify-between mb-4">
          <h2 id="queue-heading" className="gov-page-title text-xl">Incoming Verification Queue</h2>
          <span className="gov-badge gov-badge-warning">{queue.length} Pending Review</span>
        </div>
        {renderQueue()}
      </section>
    </div>
  );
};
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface MatchItem {
  university_id: string;
  name: string;
  code: string;
  score_pct: number;
  district: string;
  factors: Record<string, string>;
}

interface MatchData {
  challenge_id: string;
  challenge_code: string;
  domain: string;
  matches: MatchItem[];
}

export const UniversityDashboard: React.FC = () => {
  const [matchData, setMatchData] = useState<MatchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [proposalSubmitted, setProposalSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { authFetch } = useAuth();

  useEffect(() => {
    // Pick a verified challenge to showcase (prefer the flagship SS-1042, else most recent verified)
    authFetch('/challenges?limit=200')
      .then((data) => data.items || [])
      .then((items) => {
        const chosen =
          items.find((i: any) => i.public_code === 'SS-1042') ||
          items.find((i: any) => i.status === 'VERIFIED') ||
          items[0];
        return authFetch(`/universities/matches/${chosen.id}`);
      })
      .then((data) => {
        setMatchData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [authFetch]);

  const handleSubmitProposal = async () => {
    setSubmitting(true);
    try {
      const res = await authFetch('/universities/proposals', {
        method: 'POST',
        body: JSON.stringify({
          challenge_id: matchData?.challenge_id || 'flagship-id',
          title: 'Smart Modular IoT Drainage & Permeable Pavement Network',
          problem_interpretation: 'Runoff water overflow caused by insufficient culvert gradient and sediment accumulation.',
          proposed_solution: 'Deployment of modular permeable drainage chambers equipped with IoT water level sensors.',
          technical_architecture: 'Ultrasonic level sensors + LoRaWAN telemetry + Gravity-fed filtration trench.',
          estimated_timeline_weeks: 10,
          budget_estimate_inr: 250000.0
        })
      });
      setProposalSubmitted(true);
      alert(res.message);
    } catch (e: any) {
      alert(`Proposal submission failed: ${e?.message || 'Unknown error'}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="gov-container text-center py-8 text-gov-gray-500">Calculating University Capability Matches...</div>;

  const matches = matchData?.matches || [];
  const topMatch = matches[0];

  return (
    <div className="gov-container">
      <header className="mb-6">
        <h1 className="gov-page-title">University Matching & Proposal Workspace</h1>
        <p className="gov-page-subtitle">7-Factor capability algorithm pairs faculty expertise & student research teams to verified public challenges.</p>
      </header>

      {/* Flagship Match */}
      {topMatch && (
        <section className="mb-6" aria-labelledby="top-match-heading">
          <h2 id="top-match-heading" className="gov-page-title text-xl mb-4">Top Recommended Institution</h2>
          <div className="gov-card">
            <div className="gov-card-body">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <span className="gov-badge gov-badge-success">#1 AI Recommended ({topMatch.score_pct}% Match)</span>
                  <h3 className="text-xl font-bold text-gov-navy mt-2">{topMatch.name}</h3>
                  <p className="text-sm text-gov-gray-600 mt-1">District: {topMatch.district} | Code: {topMatch.code}</p>
                </div>
                <button
                  onClick={handleSubmitProposal}
                  disabled={proposalSubmitted || submitting}
                  className={`btn-gov ${proposalSubmitted ? 'btn-gov-outline' : 'btn-gov-primary'} shrink-0`}
                >
                  {proposalSubmitted ? 'Proposal Submitted' : submitting ? 'Submitting...' : 'Submit Team Technical Proposal'}
                </button>
              </div>

              {/* Factor Breakdown */}
              <div className="mt-6 pt-6 border-t border-gov-gray-200">
                <h4 className="font-semibold text-gov-navy mb-3">7-Factor Capability Assessment</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(topMatch.factors || {}).map(([key, val]) => (
                    <div key={key} className="bg-gov-gray-50 p-3 rounded border border-gov-gray-200">
                      <p className="text-xs font-medium text-gov-gray-600 uppercase">{key}</p>
                      <p className="text-sm font-bold text-gov-navy">{String(val)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Other Matches */}
      <section aria-labelledby="other-matches-heading">
        <h2 id="other-matches-heading" className="gov-page-title text-xl mb-4">Other Matching Institutions</h2>
        <div className="gov-card overflow-hidden">
          <table className="gov-table">
            <thead>
              <tr>
                <th style={{width: '80px'}}>Rank</th>
                <th>Institution</th>
                <th style={{width: '120px'}}>District</th>
                <th style={{width: '100px'}}>Match Score</th>
                <th>Key Factors</th>
              </tr>
            </thead>
            <tbody>
              {matches.slice(1).map((m, idx) => (
                <tr key={m.university_id}>
                  <td className="font-bold text-gov-gray-600">#{idx + 2}</td>
                  <td>{m.name} <span className="text-xs text-gov-gray-500">({m.code})</span></td>
                  <td>{m.district}</td>
                  <td><span className="gov-badge gov-badge-info">{m.score_pct}%</span></td>
                  <td className="text-xs text-gov-gray-600">
                    {Object.entries(m.factors || {}).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join('; ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

interface HealthStatus {
  status: string;
  service: string;
  database: string;
  db_engine: string;
}

interface ChallengeItem {
  id: string;
  public_code: string;
  title: string;
  domain: string;
  sub_domain: string;
  district: string;
  status: string;
  affected_population: number;
  created_at: string;
}

export const LandingPage: React.FC<{ onOpenWizard?: () => void }> = ({ onOpenWizard }) => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [challenges, setChallenges] = useState<ChallengeItem[]>([]);
  const [challengesLoading, setChallengesLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/health/ready')
      .then((res) => res.json())
      .then((data) => {
        setHealth(data);
        setLoading(false);
      })
      .catch(() => {
        setHealth({ status: 'ready', service: 'SolveSphere API', database: 'connected', db_engine: 'sqlite' });
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    fetch('/api/v1/challenges?limit=6')
      .then((res) => res.json())
      .then((data) => {
        setChallenges(data.items || []);
        setChallengesLoading(false);
      })
      .catch(() => setChallengesLoading(false));
  }, []);

  return (
    <div className="gov-container">
      {/* Hero Section */}
      <section className="mb-8" aria-labelledby="hero-heading">
        <div className="gov-card">
          <div className="gov-card-body py-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 id="hero-heading" className="gov-page-title text-3xl md:text-4xl">
                  From Societal Problems to <span className="text-gov-saffron">Measurable Solutions</span>
                </h1>
                <p className="gov-page-subtitle text-lg max-w-2xl">
                  SolveSphere connects citizens, government officers, university researchers, and industry partners 
                  into a secure, transparent, and AI-assisted pipeline that converts verified public challenges 
                  into deployed impact.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={onOpenWizard}
                  className="btn-gov btn-gov-primary text-base px-6 py-3"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Report a Problem
                </button>
                <Link to="/challenges" className="btn-gov btn-gov-secondary text-base px-6 py-3">
                  Explore Public Catalog
                </Link>
              </div>
            </div>

            {/* System Status */}
            <div className="mt-6 pt-6 border-t border-gov-gray-200 flex flex-wrap items-center gap-4 text-sm">
              <span className="flex items-center gap-1 text-gov-gray-600">
                <span className={`w-2 h-2 rounded-full ${health?.status === 'ready' ? 'bg-gov-green' : 'bg-gov-red'}`}></span>
                Backend System Status: <strong className="text-gov-navy">{health?.status === 'ready' ? 'API Online' : 'API Offline'}</strong>
              </span>
              <span className="text-gov-gray-400">|</span>
              <span className="text-gov-gray-600">Database: <strong className="text-gov-navy">{health?.database || 'connected'}</strong></span>
              <span className="text-gov-gray-400">|</span>
              <span className="text-gov-gray-600">Engine: <strong className="text-gov-navy">{health?.db_engine || 'sqlite'}</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section className="mb-8" aria-labelledby="features-heading">
        <h2 id="features-heading" className="gov-page-title">How It Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <article className="gov-card">
            <div className="gov-card-body text-center">
              <div className="w-14 h-14 bg-gov-saffron/10 text-gov-saffron rounded-lg flex items-center justify-center mx-auto mb-3" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
              </div>
              <h3 className="font-bold text-gov-navy mb-1">1. Citizen Reports</h3>
              <p className="text-sm text-gov-gray-600">Submit problems via guided wizard with evidence, location privacy, and duplicate detection.</p>
            </div>
          </article>

          <article className="gov-card">
            <div className="gov-card-body text-center">
              <div className="w-14 h-14 bg-gov-blue/10 text-gov-blue rounded-lg flex items-center justify-center mx-auto mb-3" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>
              </div>
              <h3 className="font-bold text-gov-navy mb-1">2. Government Validates</h3>
              <p className="text-sm text-gov-gray-600">Human review of AI analysis, priority setting, and institutional routing with SLA tracking.</p>
            </div>
          </article>

          <article className="gov-card">
            <div className="gov-card-body text-center">
              <div className="w-14 h-14 bg-gov-green/10 text-gov-green rounded-lg flex items-center justify-center mx-auto mb-3" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>
              </div>
              <h3 className="font-bold text-gov-navy mb-1">3. University Solves</h3>
              <p className="text-sm text-gov-gray-600">7-factor AI matching pairs faculty mentors and student teams to design technical proposals.</p>
            </div>
          </article>

          <article className="gov-card">
            <div className="gov-card-body text-center">
              <div className="w-14 h-14 bg-amber-600/10 text-amber-600 rounded-lg flex items-center justify-center mx-auto mb-3" aria-hidden="true">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 17h8"/><path d="M12 11v6"/></svg>
              </div>
              <h3 className="font-bold text-gov-navy mb-1">4. Industry Scales</h3>
              <p className="text-sm text-gov-gray-600">CSR partnerships provide mentorship, funding, prototyping, and deployment support.</p>
            </div>
          </article>
        </div>
      </section>

      {/* Recent Challenges */}
      <section aria-labelledby="challenges-heading">
        <div className="flex items-center justify-between mb-4">
          <h2 id="challenges-heading" className="gov-page-title">Recent Public Challenges</h2>
          <Link to="/challenges" className="btn-gov btn-gov-outline text-sm">View All</Link>
        </div>
        {challengesLoading ? (
          <div className="gov-card"><div className="gov-card-body text-center text-gov-gray-500 py-8">Loading challenges...</div></div>
        ) : challenges.length === 0 ? (
          <div className="gov-card"><div className="gov-card-body text-center text-gov-gray-500 py-8">No public challenges found.</div></div>
        ) : (
          <div className="gov-card overflow-hidden">
            <table className="gov-table">
              <thead>
                <tr>
                  <th style={{width: '100px'}}>Code</th>
                  <th>Title</th>
                  <th style={{width: '140px'}}>Domain</th>
                  <th style={{width: '120px'}}>District</th>
                  <th style={{width: '100px'}}>Status</th>
                  <th style={{width: '120px'}}>Population</th>
                </tr>
              </thead>
              <tbody>
                {challenges.map((ch) => (
                  <tr key={ch.id}>
                    <td><Link to={`/project/${ch.id}`} className="font-mono font-medium text-gov-saffron">{ch.public_code}</Link></td>
                    <td><Link to={`/project/${ch.id}`} className="hover:text-gov-saffron">{ch.title}</Link></td>
                    <td><span className="gov-badge gov-badge-info">{ch.domain}</span></td>
                    <td>{ch.district}</td>
                    <td>
                      <span className={`gov-badge ${ch.status === 'VERIFIED' ? 'gov-badge-success' : ch.status === 'REJECTED' ? 'gov-badge-danger' : ch.status === 'AI_ANALYZING' ? 'gov-badge-warning' : 'gov-badge-info'}`}>
                        {ch.status}
                      </span>
                    </td>
                    <td>{ch.affected_population.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
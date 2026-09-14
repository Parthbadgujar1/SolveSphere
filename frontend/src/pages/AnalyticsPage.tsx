import React, { useEffect, useState } from 'react';

interface NorthStarMetric {
  title: string;
  value: number;
  total_verified: number;
  conversion_rate_pct: number;
}

interface KPIs {
  submitted_challenges: number;
  verified_challenges: number;
  rejected_challenges: number;
  resolved_challenges: number;
  deployed_solutions: number;
  participating_universities: number;
  industry_partners: number;
  citizen_satisfaction_avg: number;
}

interface CategoryItem {
  category: string;
  count: number;
}

interface ImpactSummary {
  status: string;
  people_reached_total: number;
  service_improvement_avg_pct: number;
  total_cost_saved_inr: number;
}

interface AnalyticsData {
  north_star_metric: NorthStarMetric;
  kpis: KPIs;
  by_category: CategoryItem[];
  impact_summary: ImpactSummary;
}

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/analytics/overview')
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="gov-container text-center py-8 text-gov-gray-500">Loading Analytics Dashboard...</div>;

  const ns = data?.north_star_metric;
  const kpis = data?.kpis;
  const byCategory = data?.by_category || [];
  const impact = data?.impact_summary;

  return (
    <div className="gov-container">
      <header className="mb-6">
        <h1 className="gov-page-title">Operational Analytics & Impact Dashboard</h1>
        <p className="gov-page-subtitle">Tracking how verified societal challenges convert into validated, deployed solutions with measurable impact.</p>
      </header>

      {/* North Star Metric */}
      <section className="mb-6" aria-labelledby="north-star-heading">
        <h2 id="north-star-heading" className="gov-page-title text-xl mb-4">North Star Metric</h2>
        <div className="gov-card">
          <div className="gov-card-body">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
              <div>
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Metric</p>
                <p className="font-bold text-gov-navy">{ns?.title || 'Verified Challenges → Deployed Solutions'}</p>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Conversion Rate</p>
                <p className="text-4xl font-bold text-gov-saffron">{ns?.conversion_rate_pct?.toFixed(1) || 0}%</p>
              </div>
              <div className="text-center">
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Deployed / Verified</p>
                <p className="text-3xl font-bold text-gov-navy">{ns?.value || 0} / {ns?.total_verified || 0}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Overview */}
      <section className="mb-6" aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="gov-page-title text-xl mb-4">Key Performance Indicators</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Total Submitted</p><p className="text-3xl font-bold text-gov-navy mt-1">{kpis?.submitted_challenges || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Verified</p><p className="text-3xl font-bold text-gov-green mt-1">{kpis?.verified_challenges || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Rejected</p><p className="text-3xl font-bold text-gov-red mt-1">{kpis?.rejected_challenges || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Resolved</p><p className="text-3xl font-bold text-gov-blue mt-1">{kpis?.resolved_challenges || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Deployed</p><p className="text-3xl font-bold text-gov-saffron mt-1">{kpis?.deployed_solutions || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Universities</p><p className="text-3xl font-bold text-gov-green mt-1">{kpis?.participating_universities || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Industry Partners</p><p className="text-3xl font-bold text-amber-600 mt-1">{kpis?.industry_partners || 0}</p></div></article>
          <article className="gov-card"><div className="gov-card-body text-center"><p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Citizen Rating</p><p className="text-3xl font-bold text-amber-600 mt-1">★ {kpis?.citizen_satisfaction_avg || 0} / 5.0</p></div></article>
        </div>
      </section>

      {/* Category Distribution */}
      <section className="mb-6" aria-labelledby="category-heading">
        <h2 id="category-heading" className="gov-page-title text-xl mb-4">Challenges by Domain Category</h2>
        <div className="gov-card overflow-hidden">
          {byCategory.length === 0 ? (
            <div className="gov-card-body text-center text-gov-gray-500 py-8">No category data available.</div>
          ) : (
            <table className="gov-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th style={{width: '100px'}}>Count</th>
                  <th>Visualization</th>
                </tr>
              </thead>
              <tbody>
                {byCategory.map((cat, idx) => (
                  <tr key={cat.category}>
                    <td>{cat.category}</td>
                    <td className="font-medium">{cat.count}</td>
                    <td>
                      <div className="w-48 h-6 bg-gov-gray-100 rounded overflow-hidden" role="img" aria-label={`${cat.category}: ${cat.count} challenges`}>
                        <div className="bg-gov-saffron h-full rounded" style={{width: `${Math.min(100, (cat.count / Math.max(1, Math.max(...byCategory.map(c => c.count)))) * 100)}%`}}></div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      {/* Impact Summary */}
      <section aria-labelledby="impact-heading">
        <h2 id="impact-heading" className="gov-page-title text-xl mb-4">Measured Impact Outcomes</h2>
        <div className="gov-card">
          <div className="gov-card-body">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200">
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">People Reached</p>
                <p className="text-2xl font-bold text-gov-navy mt-1">{impact?.people_reached_total?.toLocaleString() || 0}</p>
              </div>
              <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200">
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Service Improvement</p>
                <p className="text-2xl font-bold text-gov-green mt-1">{impact?.service_improvement_avg_pct?.toFixed(1) || 0}%</p>
              </div>
              <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200">
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Cost Saved (INR)</p>
                <p className="text-2xl font-bold text-gov-saffron mt-1">₹{(impact?.total_cost_saved_inr || 0).toLocaleString()}</p>
              </div>
              <div className="bg-gov-gray-50 p-4 rounded border border-gov-gray-200">
                <p className="text-xs font-medium text-gov-gray-600 uppercase tracking-wider">Data Status</p>
                <p className="text-sm font-medium mt-1">
                  <span className={`gov-badge ${impact?.status?.includes('LIVE') ? 'gov-badge-success' : 'gov-badge-warning'}`}>
                    {impact?.status || 'NO_IMPACT_DATA'}
                  </span>
                </p>
            </div>
          </div>
        </div>
      </div>
      </section>
    </div>
  );
};
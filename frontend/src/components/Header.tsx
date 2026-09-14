import React from 'react';
import { useAuth } from '../context/AuthContext';

const roleName: Record<string, string> = {
  CITIZEN: 'Citizen',
  GOVERNMENT: 'Government Officer',
  UNIVERSITY: 'University Researcher',
  INDUSTRY: 'Industry Partner',
};

export const Header: React.FC = () => {
  const { role, user } = useAuth();
  const displayName = user?.name || user?.display_name || roleName[role] || role;

  return (
    <header className="gov-header" role="banner">
      <div className="gov-header-inner">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gov-saffron rounded flex items-center justify-center flex-shrink-0" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0a1a3a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <path d="M12 6v6l4 2"/>
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">SolveSphere</h1>
              <p className="text-xs text-gov-gray-300">Smart India Hackathon 2024 - Problem Statement 26043</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gov-gray-300">
            <span className="px-2 py-1 bg-gov-saffron/20 text-gov-saffron rounded font-medium">Government of India</span>
            <span className="px-2 py-1 bg-gov-navy-light rounded font-medium" title={`Signed in as ${displayName}`}>
              Signed in: {displayName} ({role})
            </span>
          </div>
        </div>
        {/* Tricolor accent bar */}
        <div className="h-1.5 flex overflow-hidden" aria-hidden="true">
          <div className="w-1/3 bg-[#ff9933]"></div>
          <div className="w-1/3 bg-white"></div>
          <div className="w-1/3 bg-[#138808]"></div>
        </div>
      </div>
    </header>
  );
};
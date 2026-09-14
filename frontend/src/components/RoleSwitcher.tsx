import React from 'react';
import { ALL_ROLES, Role } from '../context/AuthContext';

interface RoleSwitcherProps {
  currentRole: Role;
  onSelectRole: (role: Role) => void;
  disabled?: boolean;
}

const roleMeta: Record<Role, { label: string; icon: string }> = {
  CITIZEN: { label: 'Citizen', icon: '👤' },
  GOVERNMENT: { label: 'Government', icon: '🏛️' },
  UNIVERSITY: { label: 'University', icon: '🎓' },
  INDUSTRY: { label: 'Industry', icon: '🏭' },
};

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ currentRole, onSelectRole, disabled }) => {
  return (
    <div className="bg-gov-gray-100 border-b border-gov-gray-200 py-2" role="region" aria-label="Demo role selector">
      <div className="gov-container py-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-gov-gray-600">
          Demo Mode — Active Role: <strong className="text-gov-navy">{roleMeta[currentRole].label}</strong>
        </span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="User roles">
          {ALL_ROLES.map((r) => {
            const active = currentRole === r;
            return (
              <button
                key={r}
                onClick={() => onSelectRole(r)}
                disabled={disabled || active}
                className={`btn-gov ${active ? 'btn-gov-primary' : 'btn-gov-outline'} gap-1`}
                aria-pressed={active}
                aria-label={`Switch to ${roleMeta[r].label} role`}
              >
                <span aria-hidden="true">{roleMeta[r].icon}</span>
                <span>{roleMeta[r].label}</span>
                {active && <span aria-hidden="true" className="text-xs">✓</span>}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
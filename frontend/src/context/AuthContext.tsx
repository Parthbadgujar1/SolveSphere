import React, { createContext, useCallback, useContext, useState } from 'react';

export type Role = 'CITIZEN' | 'GOVERNMENT' | 'UNIVERSITY' | 'INDUSTRY';

export const ALL_ROLES: Role[] = ['CITIZEN', 'GOVERNMENT', 'UNIVERSITY', 'INDUSTRY'];

export const ROLE_HOME: Record<Role, string> = {
  CITIZEN: '/',
  GOVERNMENT: '/government',
  UNIVERSITY: '/university',
  INDUSTRY: '/industry',
};

interface AuthState {
  role: Role;
  token: string | null;
  user: any;
  switching: boolean;
  switchRole: (role: Role) => Promise<void>;
  authFetch: (path: string, options?: RequestInit) => Promise<any>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [role, setRole] = useState<Role>(() => {
    const saved = localStorage.getItem('solvesphere_role');
    return ALL_ROLES.includes(saved as Role) ? (saved as Role) : 'CITIZEN';
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('solvesphere_token'));
  const [user, setUser] = useState<any>(null);
  const [switching, setSwitching] = useState(false);

  const switchRole = useCallback(async (nextRole: Role) => {
    setSwitching(true);
    try {
      const res = await fetch(`/api/v1/auth/demo-login?role=${nextRole}`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `Login failed (${res.status})`);
      setRole(nextRole);
      setToken(data.access_token);
      setUser(data.user || null);
      localStorage.setItem('solvesphere_role', nextRole);
      if (data.access_token) localStorage.setItem('solvesphere_token', data.access_token);
    } finally {
      setSwitching(false);
    }
  }, []);

  const authFetch = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const headers: Record<string, string> = {};
      if (options.body !== undefined && typeof options.body === 'string') {
        headers['Content-Type'] = 'application/json';
      }
      Object.assign(headers, options.headers as Record<string, string> | undefined);
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const url = path.startsWith('http') || path.startsWith('/api') ? path : `/api/v1${path}`;
      const res = await fetch(url, { ...options, headers });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.detail || `HTTP Error ${res.status}`);
      return data;
    },
    [token]
  );

  return (
    <AuthContext.Provider value={{ role, token, user, switching, switchRole, authFetch }}>
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
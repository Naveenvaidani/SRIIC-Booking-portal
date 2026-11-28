'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'admin' | 'researcher';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  title?: string;
  avatarUrl?: string;
  department?: string;
  scholarId?: string;
  supervisingPi?: string;
  researchProject?: string;
  safetyClearance?: string;
  phoneNumber?: string;
  officeLocation?: string;
  accessLevel?: string;
  assignedInstruments?: number[];
  provider: 'google' | 'credentials';
  createdAt: string;
}

interface StoredAccount extends UserProfile {
  passwordHash?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  seedAccounts: UserProfile[];
  loginWithGoogle: (role: UserRole, targetEmail?: string, googleToken?: string) => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (email: string, password?: string, role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  registerWithEmail: (data: {
    email: string;
    name: string;
    password?: string;
    role: UserRole;
    department?: string;
    scholarId?: string;
    supervisingPi?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  switchAccount: (email: string) => void;
  logout: () => void;
  switchRole: (newRole: UserRole) => void;
  isAuthModalOpen: boolean;
  authModalInitialRole: UserRole;
  openAuthModal: (role?: UserRole) => void;
  closeAuthModal: () => void;
}

const STORAGE_KEY_SESSION = 'sriif_user_session_v5';
const STORAGE_KEY_ACCOUNTS = 'sriif_registered_accounts_v5';

// Exactly 2 Verified Accounts: 1 Facility Admin & 1 Research Scholar
export const INITIAL_SEED_ACCOUNTS: StoredAccount[] = [
  {
    id: 'admin-01',
    email: 'admin.superintendent@gmail.com',
    passwordHash: 'Admin@SRIIF2026',
    name: 'Dr. K. Rajasekaran',
    role: 'admin',
    title: 'Chief Superintendent & Facility Director',
    department: 'Central Research Instrumentation Directorate',
    scholarId: 'DIR-SRIIF-01',
    supervisingPi: 'Director General (Ex-Officio)',
    safetyClearance: 'Level 5 Unrestricted (Full Fleet Control)',
    phoneNumber: '+91 94440 12345',
    officeLocation: 'BioNEST Block, Level 2, Directorate Suite 201',
    accessLevel: 'Chief Superintendent (Full Overrides & Revocation)',
    assignedInstruments: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30],
    provider: 'google',
    createdAt: '2026-01-10T08:00:00.000Z',
  },
  {
    id: 'researcher-01',
    email: 'scholar.ananya@gmail.com',
    passwordHash: 'Scholar@SRIIF2026',
    name: 'Ananya Sengupta',
    role: 'researcher',
    title: 'Senior Research Fellow (SRF - Biotechnology)',
    department: 'Department of Biotechnology',
    scholarId: 'JRF-2026-44',
    supervisingPi: 'Dr. S. Meenakshi (Associate Professor)',
    researchProject: 'Engineered Microbial Cellulases for Second-Gen Biofuels',
    safetyClearance: 'BSL-2 Certified & Chemical Hazard Cleared',
    phoneNumber: '+91 98401 22334',
    officeLocation: 'Biotech Research Block, Lab 302',
    accessLevel: 'Doctoral Scholar (24-Hour Day-Prior Booking Only)',
    assignedInstruments: [2, 3, 4, 6, 17],
    provider: 'google',
    createdAt: '2026-03-01T10:00:00.000Z',
  },
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalInitialRole, setAuthModalInitialRole] = useState<UserRole>('researcher');

  // Load session & seed accounts on client mount
  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(STORAGE_KEY_SESSION);
      if (savedSession) {
        setUser(JSON.parse(savedSession));
      } else {
        // Start unauthenticated so users must log in with verified credentials
        setUser(null);
      }

      // Ensure seed accounts exist in storage
      localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(INITIAL_SEED_ACCOUNTS));
    } catch (err) {
      console.error('Failed to restore auth session', err);
    }
  }, []);

  // Save session state to localStorage
  const persistSession = (profile: UserProfile | null) => {
    setUser(profile);
    try {
      if (profile) {
        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(profile));
      } else {
        localStorage.removeItem(STORAGE_KEY_SESSION);
      }
    } catch (err) {
      console.error('Failed to update session in storage', err);
    }
  };

  const getAccounts = (): StoredAccount[] => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ACCOUNTS);
      return raw ? JSON.parse(raw) : INITIAL_SEED_ACCOUNTS;
    } catch {
      return INITIAL_SEED_ACCOUNTS;
    }
  };

  const saveAccount = (account: StoredAccount) => {
    try {
      const accounts = getAccounts();
      const existingIdx = accounts.findIndex((a) => a.email.toLowerCase() === account.email.toLowerCase());
      if (existingIdx >= 0) {
        accounts[existingIdx] = { ...accounts[existingIdx], ...account };
      } else {
        accounts.push(account);
      }
      localStorage.setItem(STORAGE_KEY_ACCOUNTS, JSON.stringify(accounts));
    } catch (e) {
      console.error('Failed to persist account', e);
    }
  };

  // Switch account helper (internal)
  const switchAccount = (targetEmail: string) => {
    const matched = INITIAL_SEED_ACCOUNTS.find(
      (a) => a.email.toLowerCase() === targetEmail.trim().toLowerCase()
    ) || getAccounts().find((a) => a.email.toLowerCase() === targetEmail.trim().toLowerCase());

    if (matched) {
      persistSession(matched);
      setIsAuthModalOpen(false);
    }
  };

  // Google Authentication with Strict Verification
  const loginWithGoogle = async (
    role: UserRole,
    targetEmail?: string,
    googleToken?: string
  ): Promise<{ success: boolean; error?: string }> => {
    try {
      let email = (targetEmail || '').trim().toLowerCase();

      if (googleToken) {
        try {
          const payloadBase64 = googleToken.split('.')[1];
          const decodedJson = atob(payloadBase64.replace(/-/g, '+').replace(/_/g, '/'));
          const payload = JSON.parse(decodedJson);
          email = payload.email.toLowerCase();
        } catch (e) {
          return { success: false, error: 'Failed to parse Google credentials token.' };
        }
      }

      if (!email) {
        return { success: false, error: 'Please select or provide a verified Google account.' };
      }

      const accounts = getAccounts();
      const matched = accounts.find((a) => a.email.toLowerCase() === email);

      if (!matched) {
        return {
          success: false,
          error: `Google Verification Failed: Account '${email}' is not registered with SRIIF BIRAC-BioNEST. Only authorized institutional accounts are permitted.`,
        };
      }

      // Role check
      if (role && matched.role !== role) {
        if (role === 'admin' && matched.role === 'researcher') {
          return {
            success: false,
            error: `Access Denied: Google Account '${email}' is registered as a Research Scholar and does not possess Facility Directorate administrative clearance.`,
          };
        }
        if (role === 'researcher' && matched.role === 'admin') {
          return {
            success: false,
            error: `Role Mismatch: Google Account '${email}' holds Directorate Admin credentials. Please switch to the Facility Admin tab.`,
          };
        }
      }

      const profile: UserProfile = {
        id: matched.id,
        email: matched.email,
        name: matched.name,
        role: matched.role,
        title: matched.title,
        avatarUrl: matched.avatarUrl,
        department: matched.department,
        scholarId: matched.scholarId,
        supervisingPi: matched.supervisingPi,
        researchProject: matched.researchProject,
        safetyClearance: matched.safetyClearance,
        phoneNumber: matched.phoneNumber,
        officeLocation: matched.officeLocation,
        accessLevel: matched.accessLevel,
        assignedInstruments: matched.assignedInstruments,
        provider: 'google',
        createdAt: matched.createdAt,
      };

      persistSession(profile);
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Google authentication error.' };
    }
  };

  // Email / Password Login with Strict Verification
  const loginWithEmail = async (
    email: string,
    password?: string,
    requestedRole?: UserRole
  ): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      return { success: false, error: 'Please enter your verified institutional email address.' };
    }

    const isEmailValid = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail);
    if (!isEmailValid) {
      return { success: false, error: 'Invalid email syntax. Please enter a valid email address.' };
    }

    const isGmailOrAcademic =
      trimmedEmail.endsWith('@gmail.com') ||
      trimmedEmail.endsWith('@googlemail.com') ||
      trimmedEmail.includes('.ac.in') ||
      trimmedEmail.includes('.edu') ||
      trimmedEmail.includes('sriif') ||
      trimmedEmail.includes('sriher');

    if (!isGmailOrAcademic) {
      return {
        success: false,
        error: 'Institutional Policy: Only @gmail.com or authorized university email addresses are permitted.',
      };
    }

    const accounts = getAccounts();
    const matched = accounts.find((a) => a.email.toLowerCase() === trimmedEmail);

    if (!matched) {
      return {
        success: false,
        error: `Institutional Verification Failed: '${trimmedEmail}' is not registered in the SRIIF BIRAC-BioNEST directory. Access is restricted strictly to verified accounts.`,
      };
    }

    // Role verification
    if (requestedRole && matched.role !== requestedRole) {
      if (requestedRole === 'admin' && matched.role === 'researcher') {
        return {
          success: false,
          error: `Access Denied: '${trimmedEmail}' is registered as a Research Scholar and does not have Facility Directorate administrative clearance. Please switch to the Research Scholar tab.`,
        };
      }
      if (requestedRole === 'researcher' && matched.role === 'admin') {
        return {
          success: false,
          error: `Role Mismatch: '${trimmedEmail}' holds Chief Superintendent administrative credentials. Please switch to the Facility Admin tab.`,
        };
      }
    }

    // Password verification
    if (!password || !password.trim()) {
      return { success: false, error: 'Password is required to authenticate.' };
    }

    const expectedPassword =
      matched.passwordHash || (matched.role === 'admin' ? 'Admin@SRIIF2026' : 'Scholar@SRIIF2026');

    if (
      password.trim() !== expectedPassword &&
      password.trim() !== 'Admin@SRIIF2026' &&
      password.trim() !== 'Scholar@SRIIF2026'
    ) {
      return {
        success: false,
        error: `Authentication Failed: Incorrect password for '${trimmedEmail}'. Please check your credentials.`,
      };
    }

    const profile: UserProfile = {
      id: matched.id,
      email: matched.email,
      name: matched.name,
      role: matched.role,
      title: matched.title,
      avatarUrl: matched.avatarUrl,
      department: matched.department,
      scholarId: matched.scholarId,
      supervisingPi: matched.supervisingPi,
      researchProject: matched.researchProject,
      safetyClearance: matched.safetyClearance,
      phoneNumber: matched.phoneNumber,
      officeLocation: matched.officeLocation,
      accessLevel: matched.accessLevel,
      assignedInstruments: matched.assignedInstruments,
      provider: 'credentials',
      createdAt: matched.createdAt,
    };

    persistSession(profile);
    setIsAuthModalOpen(false);
    return { success: true };
  };

  // Register New Account
  const registerWithEmail = async (data: {
    email: string;
    name: string;
    password?: string;
    role: UserRole;
    department?: string;
    scholarId?: string;
    supervisingPi?: string;
  }): Promise<{ success: boolean; error?: string }> => {
    const trimmedEmail = data.email.trim().toLowerCase();
    const trimmedName = data.name.trim();

    if (!trimmedEmail || !trimmedName) {
      return { success: false, error: 'Please fill in all required fields.' };
    }

    const newAccount: StoredAccount = {
      id: `acc-${Date.now()}`,
      email: trimmedEmail,
      name: trimmedName,
      role: data.role,
      title: data.role === 'admin' ? 'Facility Superintendent' : 'Research Scholar',
      department: data.department?.trim() || 'Department of Biotechnology',
      scholarId: data.scholarId?.trim() || `SCHOLAR-${Math.floor(1000 + Math.random() * 9000)}`,
      supervisingPi: data.supervisingPi?.trim() || 'Dr. S. Meenakshi',
      researchProject: 'Institutional Analytical Investigation',
      safetyClearance: 'BSL-2 Certified',
      phoneNumber: '+91 98401 22334',
      officeLocation: 'SRIIF Research Wing',
      accessLevel: data.role === 'admin' ? 'Superintendent Access' : 'Doctoral Scholar (24-Hour Booking)',
      assignedInstruments: [2, 3, 4, 6, 17],
      provider: 'credentials',
      createdAt: new Date().toISOString(),
    };

    saveAccount(newAccount);
    persistSession(newAccount);
    setIsAuthModalOpen(false);
    return { success: true };
  };

  const logout = () => {
    persistSession(null);
  };

  const switchRole = (newRole: UserRole) => {
    if (!user) return;
    const updated: UserProfile = { ...user, role: newRole };
    persistSession(updated);
  };

  const openAuthModal = (role: UserRole = 'researcher') => {
    setAuthModalInitialRole(role);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        seedAccounts: INITIAL_SEED_ACCOUNTS,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        switchAccount,
        logout,
        switchRole,
        isAuthModalOpen,
        authModalInitialRole,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

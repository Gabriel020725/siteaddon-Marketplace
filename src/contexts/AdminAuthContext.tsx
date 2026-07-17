import React, { createContext, useContext, useState, useEffect } from 'react';

type AdminAuthContextType = {
  isAdminLoggedIn: boolean;
  adminLogin: (password: string) => Promise<boolean>;
  adminLogout: () => void;
};

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Verificar se há sessão admin no localStorage ao carregar
  useEffect(() => {
    const savedAuth = localStorage.getItem('adminLoggedIn');
    if (savedAuth === 'true') {
      setIsAdminLoggedIn(true);
    }
    setIsLoading(false);
  }, []);

  const adminLogin = async (password: string): Promise<boolean> => {
    try {
      // Validar senha no servidor
      const response = await fetch('/api/trpc/auth.adminLogin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          json: { password },
        }),
      });

      if (response.ok) {
        setIsAdminLoggedIn(true);
        localStorage.setItem('adminLoggedIn', 'true');
        return true;
      } else {
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const adminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem('adminLoggedIn');
  };

  if (isLoading) {
    return null;
  }

  return (
    <AdminAuthContext.Provider value={{ isAdminLoggedIn, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return context;
}

import React, { createContext, useContext, useState, type ReactNode } from 'react';

interface AuthContextType {
  userId: string;
  setUserId: (id: string) => void;
  authToken: string | null;
  setAuthToken: (token: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [userId, setUserId] = useState<string>(
    () => localStorage.getItem('userId') || '1',
  );
  const [authToken, setAuthToken] = useState<string | null>(
    () => localStorage.getItem('authToken'),
  );

  const handleSetUserId = (id: string) => {
    setUserId(id);
    localStorage.setItem('userId', id);
  };

  const handleSetAuthToken = (token: string | null) => {
    setAuthToken(token);
    if (token) {
      localStorage.setItem('authToken', token);
    } else {
      localStorage.removeItem('authToken');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userId,
        setUserId: handleSetUserId,
        authToken,
        setAuthToken: handleSetAuthToken,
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

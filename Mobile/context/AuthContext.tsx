import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { getStoredToken, setStoredToken, clearStoredToken } from '@/store/services/baseApi';
import { getCurrentUser, type UserProfile } from '@/services/auth';

/**
 * Authentication Context
 * Manages JWT token state and user profile.
 */

interface AuthContextType {
    isAuthenticated: boolean;
    userEmail: string | null;
    userProfile: UserProfile | null;
    token: string | null;
    login: (email: string, token: string, user?: UserProfile) => void;
    logout: () => void;
    refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    isAuthenticated: false,
    userEmail: null,
    userProfile: null,
    token: null,
    login: () => { },
    logout: () => { },
    refreshProfile: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [token, setToken] = useState<string | null>(null);

    // Check for existing token on mount
    useEffect(() => {
        (async () => {
            const savedToken = await getStoredToken();
            if (savedToken) {
                setToken(savedToken);
                setIsAuthenticated(true);
                // Try to load profile
                const profile = await getCurrentUser();
                if (profile) {
                    setUserProfile(profile);
                    setUserEmail(profile.email);
                }
            }
        })();
    }, []);

    const login = useCallback((email: string, newToken: string, user?: UserProfile) => {
        setIsAuthenticated(true);
        setUserEmail(email);
        setToken(newToken);
        if (user) setUserProfile(user);
        setStoredToken(newToken);
    }, []);

    const logout = useCallback(async () => {
        setIsAuthenticated(false);
        setUserEmail(null);
        setUserProfile(null);
        setToken(null);
        await clearStoredToken();
    }, []);

    const refreshProfile = useCallback(async () => {
        const profile = await getCurrentUser();
        if (profile) {
            setUserProfile(profile);
            setUserEmail(profile.email);
        }
    }, []);

    const value = useMemo(
        () => ({ isAuthenticated, userEmail, userProfile, token, login, logout, refreshProfile }),
        [isAuthenticated, userEmail, userProfile, token, login, logout, refreshProfile]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    return useContext(AuthContext);
}

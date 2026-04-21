/**
 * Authentication Service
 * Connects to /api/auth/* endpoints on the backend.
 */
import { setStoredToken, clearStoredToken, getStoredToken } from "@/store/services/baseApi";

const BASE_URL = "http://localhost:5000/api";

export interface AuthResult {
    success: boolean;
    error?: string;
    token?: string;
    user?: {
        _id: string;
        name: string;
        email: string;
        phone?: string;
        location?: {
            state?: string;
            district?: string;
            village?: string;
        };
    };
}

export interface UserProfile {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    location?: {
        state?: string;
        district?: string;
        village?: string;
    };
}

/**
 * Register a new farmer account.
 */
export async function registerUser(
    name: string,
    email: string,
    password: string,
    phone?: string,
    location?: { state?: string; district?: string; village?: string }
): Promise<AuthResult> {
    try {
        const response = await fetch(`${BASE_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password, phone, location }),
        });

        const data = await response.json();

        if (response.ok && data.data?.token) {
            await setStoredToken(data.data.token);
            return { success: true, token: data.data.token, user: data.data.user };
        }

        return { success: false, error: data.message || "Registration failed" };
    } catch (err: any) {
        return { success: false, error: err.message || "Network error" };
    }
}

/**
 * Login with email and password.
 */
export async function loginUser(
    email: string,
    password: string
): Promise<AuthResult> {
    if (!email.trim() || !password.trim()) {
        return { success: false, error: "emptyFields" };
    }

    try {
        const response = await fetch(`${BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
        });

        const data = await response.json();

        if (response.ok && data.data?.token) {
            await setStoredToken(data.data.token);
            return { success: true, token: data.data.token, user: data.data.user };
        }

        return { success: false, error: data.message || "invalidCredentials" };
    } catch (err: any) {
        // Demo fallback — lets you preview the UI when backend is offline
        if (email.toLowerCase().includes("demo")) {
            const demoToken = "demo_token_offline";
            await setStoredToken(demoToken);
            return {
                success: true,
                token: demoToken,
                user: { _id: "demo", name: "Demo Farmer", email, phone: "+0000000000" },
            };
        }
        return { success: false, error: "Backend unreachable. Use an email containing 'demo' to preview offline." };
    }
}

/**
 * Get current user profile.
 */
export async function getCurrentUser(): Promise<UserProfile | null> {
    try {
        const token = await getStoredToken();
        if (!token) return null;

        const response = await fetch(`${BASE_URL}/auth/me`, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        });

        if (!response.ok) return null;

        const data = await response.json();
        return data.data || data;
    } catch {
        return null;
    }
}

/**
 * Update user profile.
 */
export async function updateProfile(
    updates: { name?: string; phone?: string }
): Promise<UserProfile | null> {
    try {
        const token = await getStoredToken();
        if (!token) return null;

        const response = await fetch(`${BASE_URL}/auth/me`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(updates),
        });

        if (!response.ok) return null;

        const data = await response.json();
        return data.data || data;
    } catch {
        return null;
    }
}

/**
 * Logout — clear stored token.
 */
export async function logoutUser(): Promise<void> {
    await clearStoredToken();
}

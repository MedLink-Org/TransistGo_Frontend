import { createContext, useContext, useState, useEffect, useRef } from "react";

const AuthContext = createContext();

const decodeToken = (token) => {
    try {
        return JSON.parse(atob(token.split(".")[1]));
    } catch {
        return null;
    }
};

function getStoredToken() {
    return localStorage.getItem("token") || sessionStorage.getItem("token") || null;
}
function getStoredRole() {
    return localStorage.getItem("role") || sessionStorage.getItem("role") || null;
}
function getStoredUser() {
    const raw = localStorage.getItem("user") || sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
}

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(getStoredToken());
    const [role, setRole] = useState(getStoredRole());
    const [user, setUser] = useState(getStoredUser());
    const logoutTimer = useRef(null);

    const scheduleAutoLogout = (currentToken) => {
        if (logoutTimer.current) clearTimeout(logoutTimer.current);
        const decoded = decodeToken(currentToken);
        if (!decoded?.exp) return;

        const expireInMs = decoded.exp * 1000 - Date.now();
        if (expireInMs <= 0) {
            logout();
            return;
        }
        logoutTimer.current = setTimeout(() => logout(), expireInMs);
    };

    useEffect(() => {
        if (token) scheduleAutoLogout(token);
        return () => {
            if (logoutTimer.current) clearTimeout(logoutTimer.current);
        };
    }, []);

    const login = (newToken, newRole, newUser, rememberMe = false) => {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("token", newToken);
        storage.setItem("role", newRole);
        storage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setRole(newRole);
        setUser(newUser);
        scheduleAutoLogout(newToken);
    };

    const register = (newToken, newRole, newUser) => {
        localStorage.setItem("token", newToken);
        localStorage.setItem("role", newRole);
        localStorage.setItem("user", JSON.stringify(newUser));
        setToken(newToken);
        setRole(newRole);
        setUser(newUser);
        scheduleAutoLogout(newToken);
    };

    const logout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("role");
        sessionStorage.removeItem("user");
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("user");
        setToken(null);
        setRole(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ token, role, user, login, logout, register }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
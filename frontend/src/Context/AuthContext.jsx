
import { createContext, useContext, useEffect, useState } from "react";
import { getMe } from "../services/authService";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        return JSON.parse(localStorage.getItem("user")) || null;
    });

    const [token, setToken] = useState(() => {
        return localStorage.getItem("token") || null;
    });

    // Add loading state
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const fetchCurrentUser = async () => {
            try {
                const savedToken = localStorage.getItem("token");

                if (!savedToken) {
                    setUser(null);
                    return;
                }

                const latestUser = await getMe();

                setUser(latestUser);

                localStorage.setItem(
                    "user",
                    JSON.stringify(latestUser)
                );

            } catch (error) {

                console.error("Failed to fetch current user:", error);

                setUser(null);
                setToken(null);

                localStorage.removeItem("user");
                localStorage.removeItem("token");

            } finally {
                setLoading(false);
            }
        };

        fetchCurrentUser();

    }, []);

    const login = (userData, authToken) => {
        setUser(userData);
        setToken(authToken);

        localStorage.setItem("user", JSON.stringify(userData));
        localStorage.setItem("token", authToken);
    };

    const logout = () => {
        setUser(null);
        setToken(null);

        localStorage.removeItem("user");
        localStorage.removeItem("token");
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                login,
                logout,
                isAuthenticated: !!token
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

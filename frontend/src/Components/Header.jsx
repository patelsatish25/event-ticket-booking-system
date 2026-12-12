
import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../Context/AuthContext";
import "./Header.css";

export default function Header({ title = "Dashboard" }) {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <header className="app-header">
            <div className="header-brand">
                <div className="header-logo">🎟️</div>

                <div className="header-title">
                    <h2>{title}</h2>
                    <span>EventHub Management Platform</span>
                </div>
            </div>

            <div className="header-actions">
                <div className="header-user">
                    <div className="header-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="header-user-info">
                        <strong>{user?.name || "User"}</strong>
                        <span>
                            {user?.role?.replace("_", " ") || "User"}
                        </span>
                    </div>
                </div>

                <button className="header-logout" onClick={handleLogout}>
                    Logout
                </button>
            </div>
        </header>
    );
}

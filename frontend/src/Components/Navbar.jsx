
import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import "./Navbar.css";

export default function Navbar() {

    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const isMasterAdmin = user?.role === "master_admin";
    const isAdmin = user?.role === "admin";

    return (
        <nav className="navbar">

            <div
                className="navbar-logo"
                onClick={() => navigate(
                    isMasterAdmin
                        ? "/master-admin"
                        : isAdmin
                            ? "/admin"
                            : "/dashboard"
                )}
            >
                <span className="brand-icon">E</span>
                EventHub
            </div>

            <div className="navbar-links">

                {/* Common links */}
                <NavLink to="/dashboard">
                    Dashboard
                </NavLink>

                <NavLink to="/my-bookings">
                    My Bookings
                </NavLink>

                {/* Admin links */}
                {(isAdmin || isMasterAdmin) && (
                    <>
                        <NavLink to="/admin">
                            Admin Dashboard
                        </NavLink>

                        <NavLink to="/admin/events">
                            Manage Events
                        </NavLink>
                    </>
                )}

                {/* Master Admin links */}
                {isMasterAdmin && (
                    <NavLink to="/master-admin">
                        Master Admin
                    </NavLink>
                )}

            </div>

            <div className="navbar-user">

                <div className="user-info">
                    <span className="user-name">
                        {user?.name || "User"}
                    </span>

                    <span className="user-role">
                        {user?.role?.replace("_", " ")}
                    </span>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </div>

        </nav>
    );
}

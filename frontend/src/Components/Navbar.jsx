
import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import "./Navbar.css";

export default function Navbar() {

    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);

    const isMasterAdmin = user?.role === "master_admin";
    const isAdmin = user?.role === "admin";

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    const getHomeRoute = () => {
        return isMasterAdmin
            ? "/master-admin"
            : isAdmin
                ? "/admin"
                : "/dashboard";
    };

    return (
        <nav className="navbar">

            {/* Logo */}
            <div
                className="navbar-logo"
                onClick={() => navigate(getHomeRoute())}
            >
                <span className="brand-icon">E</span>
                EventHub
            </div>

            {/* Navigation Links */}
            <div className="navbar-links">

                {/* Common Links */}
                <NavLink
                    to="/dashboard"
                    end
                    className={({ isActive }) =>
                        isActive ? "active" : ""
                    }
                >
                    Dashboard
                </NavLink>

                <NavLink
                    to="/events"
                    className={({ isActive }) =>
                        isActive ? "active" : ""
                    }
                >
                    Discover Events
                </NavLink>

                <NavLink
                    to="/my-bookings"
                    className={({ isActive }) =>
                        isActive ? "active" : ""
                    }
                >
                    My Bookings
                </NavLink>

                {/* Admin Links */}
                {(isAdmin || isMasterAdmin) && (
                    <>
                        <NavLink
                            to="/admin"
                            end
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            Admin Dashboard
                        </NavLink>

                        <NavLink
                            to="/admin/events"
                            className={({ isActive }) =>
                                isActive ? "active" : ""
                            }
                        >
                            Manage Events
                        </NavLink>
                    </>
                )}

                {/* Master Admin */}
                {isMasterAdmin && (
                    <NavLink
                        to="/master-admin"
                        end
                        className={({ isActive }) =>
                            isActive ? "active" : ""
                        }
                    >
                        Master Admin
                    </NavLink>
                )}

            </div>

            {/* User Details */}
            <div className="navbar-user">

                <div className="user-info">
                    <span className="user-name">
                        {user?.name || "User"}
                    </span>

                    <span className="user-role">
                        {user?.role?.replace("_", " ") || "User"}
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

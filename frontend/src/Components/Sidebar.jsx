
import { NavLink } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthContext";
import "./Sidebar.css";

export default function Sidebar() {
    const { user } = useContext(AuthContext);

    const isAdmin = user?.role === "admin";
    const isMasterAdmin = user?.role === "master_admin";
    const hasManagementAccess = isAdmin || isMasterAdmin;

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <span className="brand-icon">E</span>
                <span>EventHub</span>
            </div>

            {/* Main Menu */}
            <div className="sidebar-section">
                <p className="sidebar-label">WORKSPACE</p>

                <NavLink to="/dashboard" className="sidebar-link">
                    <span>⌂</span> Home
                </NavLink>

                <NavLink to="/my-bookings" className="sidebar-link">
                    <span>▣</span> My Bookings
                </NavLink>
            </div>

            {/* Event Management */}
            {hasManagementAccess && (
                <div className="sidebar-section">
                    <p className="sidebar-label">MANAGEMENT</p>

                    <NavLink to="/admin" className="sidebar-link">
                        <span>▦</span> Overview
                    </NavLink>

                    <NavLink to="/events/manage" className="sidebar-link">
                        <span>◈</span> Event Management
                    </NavLink>
                </div>
            )}

            {/* Master Admin Only */}
            {isMasterAdmin && (
                <div className="sidebar-section">
                    <p className="sidebar-label">ADMINISTRATION</p>

                    <NavLink
                        to="/master-admin"
                        end
                        className="sidebar-link"
                    >
                        <span>♙</span> User Management
                    </NavLink>

                    <NavLink
                        to="/master-admin/analytics"
                        className="sidebar-link"
                    >
                        <span>▤</span> Analytics & Reports
                    </NavLink>
                </div>
            )}

            {/* Personal */}
            <div className="sidebar-section">
                <p className="sidebar-label">PERSONAL</p>

                <NavLink to="/profile" className="sidebar-link">
                    <span>♙</span> My Profile
                </NavLink>
            </div>

            <div className="sidebar-bottom">
                <span>EventHub</span>
                <small>Event Booking Platform</small>
            </div>
        </aside>
    );
}

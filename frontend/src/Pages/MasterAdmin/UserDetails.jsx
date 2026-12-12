
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    getUserById,
    updateUserRoles,
   
} from "../../services/User";

import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";

import "./UserDetails.css";

export default function UserDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [selectedRole, setSelectedRole] = useState("");
    const [loading, setLoading] = useState(true);
    const [savingRole, setSavingRole] = useState(false);
    const [error, setError] = useState("");
    const [roleMessage, setRoleMessage] = useState("");

    // Fetch selected user
    useEffect(() => {
        fetchUserDetails();
    }, [id]);

    const fetchUserDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getUserById(id);
            const userData = response.data.data;

            if (!userData || !userData.user) {
                setUser(null);
                setError("User not found.");
                return;
            }

            setUser({
                ...userData.user,
                totalCreatedEvents: userData.totalCreatedEvents ?? 0,
                totalBookedEvents: userData.totalBookedEvents ?? 0,
                totalCancelledEvents: userData.totalCancelledEvents ?? 0
            });

            setSelectedRole(userData.user.role);

        } catch (err) {
            console.error("Fetch user error:", err);

            setUser(null);
            setError(
                err.response?.data?.message ||
                "Unable to load user details."
            );
        } finally {
            setLoading(false);
        }
    };

    // Update user role
    const handleSaveRole = async () => {
        if (!selectedRole || selectedRole === user?.role) {
            return;
        }

        try {
            setSavingRole(true);
            setRoleMessage("");

            await updateUserRoles(id, selectedRole);

            setUser(prev => ({
                ...prev,
                role: selectedRole
            }));

            setRoleMessage("Role updated successfully.");
            fetchUserDetails();

        } catch (err) {
            console.error("Update role error:", err);

            setRoleMessage(
                err.response?.data?.message ||
                "Unable to update user role."
            );
        } finally {
            setSavingRole(false);
        }
    };

    const getInitial = (name) => {
        return name?.charAt(0)?.toUpperCase() || "U";
    };

    const roles = [
        {
            value: "user",
            label: "User",
            description: "Can browse events and book tickets."
        },
        {
            value: "admin",
            label: "Admin",
            description: "Can create and manage events."
        },
        {
            value: "master_admin",
            label: "Master Admin",
            description: "Has complete platform access."
        }
    ];

    return (
        <div className="app-layout">

            <Sidebar />

            <div className="main-layout">

                <Header title="User Details" />

                <main className="user-details-container">

                    <button
                        className="back-button"
                        onClick={() => navigate("/master-admin")}
                    >
                        ← Back to Users
                    </button>

                    {loading ? (
                        <div className="details-state">
                            <div className="details-spinner"></div>
                            <h3>Loading User Details...</h3>
                        </div>
                    ) : error ? (
                        <div className="details-state error-state">
                            <div className="details-state-icon">!</div>
                            <h2>Unable to Load User</h2>
                            <p>{error}</p>

                            <button onClick={fetchUserDetails}>
                                Try Again
                            </button>
                        </div>
                    ) : user && (
                        <>

                            {/* User Profile */}

                            <section className="user-profile-card">

                                <div className="profile-avatar">
                                    {getInitial(user.name)}
                                </div>

                                <div className="profile-main-info">

                                    <span className="profile-label">
                                        USER PROFILE
                                    </span>

                                    <h1>{user.name}</h1>

                                    <p>{user.email}</p>

                                    <span className={`role-badge ${user.role}`}>
                                        {user.role?.replace("_", " ")}
                                    </span>

                                </div>

                                <div className="profile-status">
                                    <span className="status-dot"></span>
                                    Registered Account
                                </div>

                            </section>


                            {/* User Statistics */}

                            <section className="user-details-stats">

                                <div className="details-stat-card">

                                    <div className="details-stat-icon purple">
                                        🎟️
                                    </div>

                                    <div>
                                        <span>Booked Events</span>

                                        <h2>
                                            {user.totalBookedEvents ?? 0}
                                        </h2>

                                        <small>Confirmed bookings</small>
                                    </div>

                                </div>


                                <div className="details-stat-card">

                                    <div className="details-stat-icon green">
                                        ◈
                                    </div>

                                    <div>
                                        <span>Created Events</span>

                                        <h2>
                                            {user.totalCreatedEvents ?? 0}
                                        </h2>

                                        <small>Events created by user</small>
                                    </div>

                                </div>


                                <div className="details-stat-card">

                                    <div className="details-stat-icon orange">
                                        ↩
                                    </div>

                                    <div>
                                        <span>Cancelled Events</span>

                                        <h2>
                                            {user.totalCancelledEvents ?? 0}
                                        </h2>

                                        <small>Cancelled bookings</small>
                                    </div>

                                </div>

                            </section>


                            {/* Account Information */}

                            <section className="details-section">

                                <div className="details-section-heading">
                                    <h2>Account Information</h2>

                                    <p>
                                        Basic information about this user account.
                                    </p>
                                </div>

                                <div className="details-info-grid">

                                    <div className="details-info-item">
                                        <span>Full Name</span>
                                        <strong>{user.name || "-"}</strong>
                                    </div>

                                    <div className="details-info-item">
                                        <span>Email Address</span>
                                        <strong>{user.email || "-"}</strong>
                                    </div>

                                    <div className="details-info-item">
                                        <span>User ID</span>
                                        <strong className="user-id">
                                            {user._id}
                                        </strong>
                                    </div>

                                    <div className="details-info-item">
                                        <span>Current Role</span>
                                        <strong className="capitalize">
                                            {user.role?.replace("_", " ") || "-"}
                                        </strong>
                                    </div>

                                    <div className="details-info-item">
                                        <span>Registration Date</span>
                                        <strong>
                                            {user.createdAt
                                                ? new Date(user.createdAt).toLocaleDateString()
                                                : "-"}
                                        </strong>
                                    </div>

                                    <div className="details-info-item">
                                        <span>Registration Time</span>
                                        <strong>
                                            {user.createdAt
                                                ? new Date(user.createdAt).toLocaleTimeString()
                                                : "-"}
                                        </strong>
                                    </div>

                                </div>

                            </section>


                            {/* Role Management */}

                            <section className="details-section role-management">

                                <div className="details-section-heading">
                                    <h2>Manage User Role</h2>

                                    <p>
                                        Select one role to assign to this user.
                                    </p>
                                </div>

                                <div className="role-options">

                                    {roles.map((item) => (
                                        <label
                                            key={item.value}
                                            className={`role-option ${
                                                selectedRole === item.value
                                                    ? "selected"
                                                    : ""
                                            }`}
                                        >

                                            <input
                                                type="checkbox"
                                                checked={
                                                    selectedRole === item.value
                                                }
                                                onChange={() => {
                                                    setSelectedRole(item.value);
                                                    setRoleMessage("");
                                                }}
                                            />

                                            <div>
                                                <strong>{item.label}</strong>
                                                <p>{item.description}</p>
                                            </div>

                                        </label>
                                    ))}

                                </div>

                                {roleMessage && (
                                    <p className={`role-message ${
                                        roleMessage.includes("successfully")
                                            ? "success"
                                            : "error"
                                    }`}>
                                        {roleMessage}
                                    </p>
                                )}

                                <button
                                    className="save-role-button"
                                    disabled={
                                        savingRole ||
                                        selectedRole === user.role
                                    }
                                    onClick={handleSaveRole}
                                >
                                    {savingRole
                                        ? "Saving..."
                                        : "Save Role"}
                                </button>

                            </section>

                        </>
                    )}

                </main>

            </div>

        </div>
    );
}


import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { getUser } from "../../services/User";
import Sidebar from "../../Components/Sidebar";
import Header from "../../Components/Header";

import "./MasterDashboard.css";

export default function MasterDashboard() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("all");
    const [loading, setLoading] = useState(true);
    const [apiError, setApiError] = useState("");

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setApiError("");

            const response = await getUser();
            setUsers(response.data || []);

        } catch (error) {
            console.error("Fetch users error:", error);

            setApiError(
                error.response?.data?.message || "Unable to fetch users"
            );
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = users.filter((user) => {
        const matchesSearch =
            user.name?.toLowerCase().includes(search.toLowerCase()) ||
            user.email?.toLowerCase().includes(search.toLowerCase());

        const matchesRole =
            role === "all" || user.role === role;

        return matchesSearch && matchesRole;
    });

    return (
        <div className="app-layout">

            <Sidebar />

            <div className="main-layout">

                <Header title="Master Admin" />

                <main className="master-dashboard-container">

                 

                    {/* Statistics */}
                    <section className="master-stats">

                        <div className="master-stat-card">
                            <div className="master-stat-icon purple">
                                👥
                            </div>
                            <div>
                                <span>Total Users</span>
                                <h2>{users.length}</h2>
                            </div>
                        </div>

                        <div className="master-stat-card">
                            <div className="master-stat-icon green">
                                ♙
                            </div>
                            <div>
                                <span>Normal Users</span>
                                <h2>
                                    {users.filter(
                                        (u) => u.role === "user"
                                    ).length}
                                </h2>
                            </div>
                        </div>

                        <div className="master-stat-card">
                            <div className="master-stat-icon orange">
                                ♔
                            </div>
                            <div>
                                <span>Admins</span>
                                <h2>
                                    {users.filter(
                                        (u) => u.role === "admin"
                                    ).length}
                                </h2>
                            </div>
                        </div>

                    </section>

                    {/* User Management */}
                    <section className="user-management">

                        <div className="user-management-heading">
                            <div>
                                <h2>Registered Users</h2>
                                <p>View and manage all registered accounts.</p>
                            </div>

                            <span className="user-count">
                                {filteredUsers.length} Users Found
                            </span>
                        </div>

                        {/* Search and Filter */}
                        <div className="user-toolbar">

                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="all">All Roles</option>
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                                <option value="master_admin">Master Admin</option>
                            </select>

                        </div>

                        {/* Users Table */}
                        <div className="users-table-container">

                            <table className="users-table">

                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Joined Date</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {loading ? (
                                        <tr>
                                            <td colSpan="5" className="table-message">
                                                Loading users...
                                            </td>
                                        </tr>
                                    ) : apiError ? (
                                        <tr>
                                            <td colSpan="5" className="table-message">
                                                <p>{apiError}</p>
                                                <button onClick={fetchUsers}>
                                                    Try Again
                                                </button>
                                            </td>
                                        </tr>
                                    ) : filteredUsers.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="table-message">
                                                No users found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredUsers.map((user) => (

                                            <tr key={user._id}>

                                                <td>
                                                    <div className="user-name-cell">
                                                        <div className="user-table-avatar">
                                                            {user.name?.charAt(0)?.toUpperCase()}
                                                        </div>
                                                        <strong>{user.name}</strong>
                                                    </div>
                                                </td>

                                                <td>{user.email}</td>

                                                <td>
                                                    <span className={`role-badge ${user.role}`}>
                                                        {user.role?.replace("_", " ")}
                                                    </span>
                                                </td>

                                                <td>
                                                    {user.createdAt
                                                        ? new Date(user.createdAt).toLocaleDateString()
                                                        : "-"}
                                                </td>

                                                <td>
                                                    <button
                                                        className="view-user-btn"
                                                        onClick={() =>
                                                            navigate(
                                                                `/master-admin/users/${user._id}`
                                                            )
                                                        }
                                                    >
                                                        View Details →
                                                    </button>
                                                </td>

                                            </tr>
                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>

                </main>
            </div>
        </div>
    );
}

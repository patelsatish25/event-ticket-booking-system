import { BrowserRouter, Route, Routes } from "react-router-dom";
import Login from "./Pages/Auth/Login";
import Signup from "./Pages/Auth/Signup";
import MasterAdminRoute from "./Pages/Routes/MasterAdminRoute";
import MasterDashboard from "./Pages/MasterAdmin/MasterDashboard";
import Dashboard from "./Pages/Users/Dashboard";
import UserDetails from "./Pages/MasterAdmin/UserDetails";
import ProtectedRoute from "./Pages/Routes/ProtectedRoute";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route element={<ProtectedRoute/>}>
               <Route path="/dashboard" element={<Dashboard />} />

                   <Route element={<MasterAdminRoute />}>
                            <Route
                                path="/master-admin"
                                element={<MasterDashboard />}
                            />

                    <Route
                        path="/master-admin/users/:id"
                        element={<UserDetails />}
                    />
                </Route>
                </Route>
               
            </Routes>
        </BrowserRouter>
    );
}
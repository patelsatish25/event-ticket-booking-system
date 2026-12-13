import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Login from "./Pages/Auth/Login";
import Signup from "./Pages/Auth/Signup";
import MasterAdminRoute from "./Pages/Routes/MasterAdminRoute";
import MasterDashboard from "./Pages/MasterAdmin/MasterDashboard";
import Dashboard from "./Pages/Users/Dashboard";
import UserDetails from "./Pages/MasterAdmin/UserDetails";
import ProtectedRoute from "./Pages/Routes/ProtectedRoute";
import EventManagement from "./Pages/Admin/EventManagemnt";
import EventDetails from "./Pages/Users/EventDetails";
import MyBookings from "./Pages/Users/MyBookings";
import NotFound from "./Pages/NotFound";

export default function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route element={<ProtectedRoute/>}>

               <Route path="/dashboard" element={<Dashboard />} />
                 <Route path="dashboard/Event/:id"  element={<EventDetails/>}/>
               <Route path="/bookings"  element={<MyBookings/>}/>
                   
                   <Route path="/events/manage" element={<EventManagement/>}/>   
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

                 <Route path="*" element={<NotFound />} />
               
            </Routes>
        </BrowserRouter>
    );
}
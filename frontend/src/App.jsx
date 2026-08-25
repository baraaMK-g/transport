import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import ContactUs from "./pages/ContactUs";
import UserContactUs from "./pages/UserContactUs";
import TripsTable from "./pages/TripsTable";
import Home from "./pages/Home";
import Login from "./pages/Login";
import BookingDetails from "./pages/BookingDetails";
import Passenger from "./pages/passenger";
import UserProfile from "./pages/UserProfile";
import Dashboard from "./pages/Admin";
import Companies from "./pages/Companies";
import Passengers from "./pages/Passengers";
import Bookings from "./pages/Bookings";
import Trips from "./pages/Trips";
import Complaints from "./pages/Complaints";
import Settings from "./pages/Settings";
import Notifications from "./pages/Notifications";
import AdminProfile from "./pages/AdminProfile";
import Vehicles from "./pages/Vehicles";
import Company from "./pages/Company";
import AddTrip from "./pages/AddTrip";
import CompanyProfile from "./pages/CompanyProfile";
import TripsManagement from "./pages/TripsManagement";
import TripDetails from "./pages/TripDetails";
import AddVehicle from "./pages/AddVehicle";
import EditVehicle from "./pages/EditeVehicle";
import EditTrip from "./pages/EditTrip";
import CompanyNotifications from "./pages/CompantNotifications";
import CompanySettings from "./pages/CompanySetting";

function getStoredUser() {
  try {
    const stored = localStorage.getItem("user");
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
}

function GuestRoute({ children }) {
  const user = getStoredUser();
  if (!user) return children;
  if (user.role === "ADMIN") return <Navigate to="/admin" replace />;
  if (user.role === "TRANSPORT_COMPANY") return <Navigate to="/company" replace />;
  return <Navigate to="/passenger" replace />;
}

function App() {
  return (
    <>
      <div className="pt-25 font-[cairo]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/contactus" element={<ContactUs />} />
          <Route path="/usercontactus" element={<UserContactUs />} />
          <Route
            path="/TripsTable"
            element={
              <ProtectedRoute>
                <TripsTable />
              </ProtectedRoute>
            }
          />
          <Route
            path="/UserProfile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/BookingDetails" element={<BookingDetails />} />
          <Route
            path="/Login"
            element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            }
          />
          <Route
            path="/passenger"
            element={
              <ProtectedRoute role="PASSENGER">
                <Passenger />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="ADMIN">
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Companies"
            element={
              <ProtectedRoute role="ADMIN">
                <Companies />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Passengers"
            element={
              <ProtectedRoute role="ADMIN">
                <Passengers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Bookings"
            element={
              <ProtectedRoute role="ADMIN">
                <Bookings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Trips"
            element={
              <ProtectedRoute role="ADMIN">
                <Trips />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Complaints"
            element={
              <ProtectedRoute role="ADMIN">
                <Complaints />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Settings"
            element={
              <ProtectedRoute role="ADMIN">
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Notifications"
            element={
              <ProtectedRoute role="ADMIN">
                <Notifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/AdminProfile"
            element={
              <ProtectedRoute role="ADMIN">
                <AdminProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/vehicles"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <Vehicles />
              </ProtectedRoute>
            }
          />
          <Route
            path="/company"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <Company />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-trip"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <AddTrip />
              </ProtectedRoute>
            }
          />
          <Route
            path="/Company-Profile"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <CompanyProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/TripsManagement"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <TripsManagement />
              </ProtectedRoute>
            }
          />
          <Route
            path="/TripDetails"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <TripDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/add-vehicle"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <AddVehicle />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-vehicle"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <EditVehicle />
              </ProtectedRoute>
            }
          />
          <Route
            path="/edit-trip"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <EditTrip />
              </ProtectedRoute>
            }
          />
          <Route
            path="/CompanyNotifications"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <CompanyNotifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/CompanySettings"
            element={
              <ProtectedRoute role="TRANSPORT_COMPANY">
                <CompanySettings />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
    </>
  );
}

export default App;
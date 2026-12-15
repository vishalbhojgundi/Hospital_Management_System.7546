import React from "react";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute";
import MainLayout from "./layout/MainLayout";
import AuthLayout from "./layout/AuthLayout";
import EditAppointment from "./pages/EditAppointment";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

import Patients from "./pages/Patients";
import AddPatient from "./pages/AddPatient";
import EditPatient from "./pages/EditPatient";
import PatientDetails from "./pages/PatientDetails";

import Doctors from "./pages/Doctors";
import AddDoctor from "./pages/AddDoctor";
import EditDoctor from "./pages/EditDoctor";

import Appointments from "./pages/Appointments";
import AddAppointment from "./pages/AddAppointment";

import Admissions from "./pages/Admissions";
import Billing from "./pages/Billing";
import Payments from "./pages/Payments";
import Laboratory from "./pages/Laboratory";
import MedicalRecords from "./pages/MedicalRecords";
import Pharmacy from "./pages/Pharmacy";
import Rooms from "./pages/Rooms";
import Staff from "./pages/Staff";
import NotFound from "./pages/NotFound";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public routes */}
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />
                </Route>

                {/* Protected routes */}
                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>

                        <Route path="/" element={<Navigate to="/dashboard" replace />} />

                        <Route path="/dashboard" element={<Dashboard />} />

                        {/* Patient routes */}
                        <Route path="/patients" element={<Patients />} />
                        <Route path="/patients/add" element={<AddPatient />} />
                        <Route path="/patients/edit/:id" element={<EditPatient />} />
                        <Route path="/patients/:id" element={<PatientDetails />} />

                        {/* Doctor routes */}
                        <Route path="/doctors" element={<Doctors />} />
                        <Route path="/doctors/add" element={<AddDoctor />} />
                        <Route path="/doctors/edit/:id" element={<EditDoctor />} />

                        {/* Appointment routes */}
                        <Route path="/appointments" element={<Appointments />} />
                        <Route path="/appointments/add" element={<AddAppointment />} />
                        <Route path="/appointments" element={<Appointments />} />
                        <Route path="/appointments/add" element={<AddAppointment />} />
                        <Route path="/appointments/edit/:id" element={<EditAppointment />} />

                        {/* Other modules */}
                        <Route path="/admissions" element={<Admissions />} />
                        <Route path="/billing" element={<Billing />} />
                        <Route path="/payments" element={<Payments />} />
                        <Route path="/laboratory" element={<Laboratory />} />
                        <Route path="/medical-records" element={<MedicalRecords />} />
                        <Route path="/pharmacy" element={<Pharmacy />} />
                        <Route path="/rooms" element={<Rooms />} />
                        <Route path="/staff" element={<Staff />} />

                        <Route path="*" element={<NotFound />} />

                    </Route>
                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default App;
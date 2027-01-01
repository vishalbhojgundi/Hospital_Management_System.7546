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

import Login from "./pages/Login";
import DoctorAppointmentApproval from "./pages/DoctorAppointmentApproval";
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
import EditAppointment from "./pages/EditAppointment";

import Admissions from "./pages/Admissions";
import Billing from "./pages/Billing";
import Payments from "./pages/Payments";
import Laboratory from "./pages/Laboratory";
import MedicalRecords from "./pages/MedicalRecords";
import Rooms from "./pages/Rooms";
import Staff from "./pages/Staff";

import RoleManagement from "./pages/RoleManagement";
import EmployeeManagement from "./pages/EmployeeManagement";
import NotFound from "./pages/NotFound";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AuthLayout />}>
                    <Route path="/login" element={<Login />} />

                    <Route
                        path="/doctor/appointment-response/:token"
                        element={<DoctorAppointmentApproval />}
                    />
                </Route>

                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>

                        <Route
                            path="/"
                            element={<Navigate to="/dashboard" replace />}
                        />

                        <Route
                            path="/dashboard"
                            element={<Dashboard />}
                        />

                        {/* Patients */}
                        <Route element={<ProtectedRoute requiredPermission="PATIENTS_VIEW" />}>
                            <Route path="/patients" element={<Patients />} />
                            <Route path="/patients/:id" element={<PatientDetails />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="PATIENTS_ADD" />}>
                            <Route path="/patients/add" element={<AddPatient />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="PATIENTS_EDIT" />}>
                            <Route path="/patients/edit/:id" element={<EditPatient />} />
                        </Route>

                        {/* Doctors */}
                        <Route element={<ProtectedRoute requiredPermission="DOCTORS_VIEW" />}>
                            <Route path="/doctors" element={<Doctors />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="DOCTORS_ADD" />}>
                            <Route path="/doctors/add" element={<AddDoctor />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="DOCTORS_EDIT" />}>
                            <Route path="/doctors/edit/:id" element={<EditDoctor />} />
                        </Route>

                        {/* Appointments */}
                        <Route element={<ProtectedRoute requiredPermission="APPOINTMENTS_VIEW" />}>
                            <Route path="/appointments" element={<Appointments />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="APPOINTMENTS_ADD" />}>
                            <Route path="/appointments/add" element={<AddAppointment />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="APPOINTMENTS_EDIT" />}>
                            <Route path="/appointments/edit/:id" element={<EditAppointment />} />
                        </Route>

                        {/* Other modules */}
                        <Route element={<ProtectedRoute requiredPermission="ADMISSIONS_VIEW" />}>
                            <Route path="/admissions" element={<Admissions />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="BILLING_VIEW" />}>
                            <Route path="/billing" element={<Billing />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="PAYMENTS_VIEW" />}>
                            <Route path="/payments" element={<Payments />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="LABORATORY_VIEW" />}>
                            <Route path="/laboratory" element={<Laboratory />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="MEDICAL_RECORDS_VIEW" />}>
                            <Route path="/medical-records" element={<MedicalRecords />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="ROOMS_VIEW" />}>
                            <Route path="/rooms" element={<Rooms />} />
                        </Route>

                        <Route element={<ProtectedRoute requiredPermission="STAFF_VIEW" />}>
                            <Route path="/staff" element={<Staff />} />
                        </Route>

                        {/* Super Admin only */}
                        <Route element={<ProtectedRoute adminOnly />}>
                            <Route path="/roles" element={<RoleManagement />} />
                            <Route path="/employees" element={<EmployeeManagement />} />
                        </Route>

                        <Route path="*" element={<NotFound />} />

                    </Route>
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
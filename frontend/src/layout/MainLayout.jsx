import React, { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Footer from "../components/Footer";

const MainLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const closeSidebar = () => setSidebarOpen(false);

    return (
        <div className="main-layout">
            <div
                className={`sidebar-backdrop ${sidebarOpen ? "visible" : ""}`}
                onClick={closeSidebar}
                aria-hidden="true"
            />

            <Sidebar isOpen={sidebarOpen} onNavigate={closeSidebar} />

            <div className="main-content">
                <Navbar onMenuClick={() => setSidebarOpen((open) => !open)} />
                <main className="page-content">
                    <div className="page-transition" key={window.location.pathname}>
                        <Outlet />
                    </div>
                </main>
                <Footer />
            </div>
        </div>
    );
};

export default MainLayout;

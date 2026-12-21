import React from "react";
import { HeartPulse, ShieldCheck } from "lucide-react";

const Footer = () => {
    return (
        <footer className="app-footer">
            <div className="footer-brand">
                <HeartPulse size={16} />
                <span>Hospital Management System</span>
            </div>
            <p>© {new Date().getFullYear()} Hospital Management System. All rights reserved.</p>
            <div className="footer-secure">
                <ShieldCheck size={15} />
                <span>Administration portal</span>
            </div>
        </footer>
    );
};

export default Footer;

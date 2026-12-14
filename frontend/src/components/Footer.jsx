
import React from "react";

const Footer = () => {
    return (
        <footer className="app-footer">
            <p>
                © {new Date().getFullYear()} Hospital Management System.
                All rights reserved.
            </p>
        </footer>
    );
};

export default Footer;

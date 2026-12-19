
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "../styles/forms.css";

const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

export default function Login() {
    const navigate = useNavigate();
    const { login } = useAuth();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await login(email, password);
            navigate("/dashboard");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card">

                {/* Hospital Logo */}
                <img
                    src="/hospital-logo.png"
                    alt="Hospital Logo"
                    className="login-logo"
                />

                <h1>Hospital Management System</h1>

                <p className="login-subtitle">
                    Welcome back! Please login to continue.
                </p>

                {/* Demo Credentials - Only in Demo Mode */}
                {DEMO_MODE && (
                    <div className="demo-credentials">
                        <h3>Demo Login Credentials</h3>

                        <p>
                            Use the following credentials to explore the project.
                        </p>

                        <p>
                            <strong>Email:</strong> admin@hospital.com
                        </p>

                        <p>
                            <strong>Password:</strong> Admin@123
                        </p>

                        <small>
                            Sample data is provided for demonstration.
                        </small>
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                {/* Login Form */}
                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Email Address</label>

                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

            </div>
        </div>
    );
}

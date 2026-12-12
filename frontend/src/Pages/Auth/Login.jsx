
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/authService";
import "./Login.css";

function Login() {
    const navigate = useNavigate();

    const [apiError, setApiError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm();

    const onSubmit = async (formData) => {
        setApiError("");
        setSuccessMessage("");

        try {
            const response = await loginUser(formData);

            // Store authentication details
            localStorage.setItem("token", response.data.token);
            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            setSuccessMessage("Login successful! Redirecting...");

            // Navigate after successful login
            setTimeout(() => {
                navigate("/dashboard");
            }, 1000);

        } catch (error) {
            if (error.response) {
                // Backend error
                setApiError(
                    error.response.data?.message ||
                    "Login failed. Please try again."
                );
            } else if (error.request) {
               
                // Network or server connection error
                setApiError(
                    "Unable to connect to server. Please try again."
                );
            } else {
                // Other errors
                setApiError(
                    error.message || "Something went wrong."
                );
            }
        }
    };

    return (
        <div className="login-page">

            {/* Left Section */}
            <div className="login-banner">
                <div className="banner-overlay">

                    <div className="brand-logo">
                        <span className="brand-icon">E</span>
                        EventHub
                    </div>

                    <div className="banner-content">
                        <span className="banner-tag">
                            YOUR NEXT EXPERIENCE STARTS HERE
                        </span>

                        <h1>
                            Discover Events.
                            <br />
                            Create Memories.
                        </h1>

                        <p>
                            Find amazing events, book your tickets,
                            and experience unforgettable moments.
                        </p>
                    </div>

                    <div className="banner-footer">
                        Your moments. Your events. Your memories.
                    </div>

                </div>
            </div>

            {/* Right Section */}
            <div className="login-form-section">
                <div className="login-card">

                    <h2>Welcome Back!</h2>

                    <p className="login-subtitle">
                        Sign in to continue your event journey.
                    </p>

                    {/* API Error Message */}
                    {apiError && (
                        <div className="api-message error">
                            {apiError}
                        </div>
                    )}

                    {/* Success Message */}
                    {successMessage && (
                        <div className="api-message success">
                            {successMessage}
                        </div>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)}>

                        {/* Email */}
                        <div className="form-group">
                            <label>Email Address</label>

                            <input
                                type="email"
                                placeholder="Enter your email"
                                {...register("email", {
                                    required: "Email is required",
                                    pattern: {
                                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                        message: "Enter a valid email",
                                    },
                                })}
                            />

                            {errors.email && (
                                <span className="error-message">
                                    {errors.email.message}
                                </span>
                            )}
                        </div>

                        {/* Password */}
                        <div className="form-group">
                            <label>Password</label>

                            <input
                                type="password"
                                placeholder="Enter your password"
                                {...register("password", {
                                    required: "Password is required",
                                    minLength: {
                                        value: 6,
                                        message: "Minimum 6 characters required",
                                    },
                                })}
                            />

                            {errors.password && (
                                <span className="error-message">
                                    {errors.password.message}
                                </span>
                            )}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Signing in..." : "Sign In"}
                        </button>

                    </form>

                    {/* Register Link */}
                    <p className="register-link">
                        Don't have an account?
                        {" "}
                        <Link to="/signup">
                            Create Account
                        </Link>
                    </p>

                </div>
            </div>

        </div>
    );
}

export default Login;

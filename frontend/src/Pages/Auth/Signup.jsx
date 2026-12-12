
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { signupUser } from "../../services/authService";
import "./Signup.css";

function Signup() {
    const navigate = useNavigate();

    const [apiError, setApiError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [Duplicate,setDuplicate]=useState(false)

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm();

    const password = watch("password");

    const onSubmit = async (formData) => {

        try {
               const { confirmPassword, ...userData } = formData;

            const response = await signupUser(userData);

            setSuccessMessage(
                response.message || "Account created successfully!"
            );

            setTimeout(() => {
                navigate("/login");
            }, 1500);
        } catch (error) {
             if (error.response) {
                setApiError(
                    error.response.data?.message ||
                    "Registration failed. Please try again."
                );
               if (error.response?.status === 409) {
    setDuplicate(true);
}
            } else if (error.request) {
                setApiError(
                    "Unable to connect to server. Please try again."
                );
            } else {
                setApiError(
                    error.message || "Something went wrong."
                );
            }
        }
        
        
    };

    return (
        <div className="signup-page">

            {/* Left Section */}
            <div className="signup-banner">
                <div className="signup-banner-content">

                    <div className="brand-logo">
                        <span className="brand-icon">E</span>
                        EventHub
                    </div>

                    <div className="banner-content">
                        <span className="banner-tag">
                            JOIN THE EXPERIENCE
                        </span>

                        <h1>
                            Every Event.
                            <br />
                            Every Moment.
                        </h1>

                        <p>
                            Create your account and discover amazing
                            events, exciting experiences and
                            unforgettable memories.
                        </p>
                    </div>

                    <div className="banner-footer">
                        Your moments. Your events. Your memories.
                    </div>

                </div>
            </div>

            {/* Right Section */}
            <div className="signup-form-section">
                <div className="signup-card">

                    <h2>Create Account</h2>

                    <p className="signup-subtitle">
                        Sign up to start exploring events.
                    </p>

                    {/* API Error */}
                    {apiError && (
                        <div className="api-message error">
                            {apiError}
                        </div>
                    )}

                    {/* Success */}
                    {successMessage && (
                        <div className="api-message success">   
                            {successMessage}
                        </div>
                    )}

                  <form
    onSubmit={handleSubmit(onSubmit)}
    onFocus={() => {
        setApiError("");
        setDuplicate(false);
    }}
>
                        {/* Name */}
                        <div className="form-group">
                            <label>Full Name</label>

                            <input
                                type="text"
                                placeholder="Enter your full name"
                                {...register("name", {
                                    required: "Name is required",
                                    minLength: {
                                        value: 2,
                                        message: "Name must be at least 2 characters",
                                    },
                                })}
                            />

                            {errors.name && (
                                <span className="error-message">
                                    {errors.name.message}
                                </span>
                            )}
                        </div>

                        {/* Email */}
                        <div className="form-group">
                            <label>Email Address</label>

                            <input
                                type="text"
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
                            {Duplicate && (
                                 <span className="error-message">
                                    Email already registered
                                </span>
                            )}
                        </div>

                        {/* Password */}
                        <div className="form-group">
                            <label>Password</label>

                            <input
                                type="password"
                                placeholder="Create a password"
                                {...register("password", {
                                    required: "Password is required",
                                    minLength: {
                                        value: 6,
                                        message: "Password must be at least 6 characters",
                                    },
                                    validate:{
                    oneUppercase: (value) => {
  return /[A-Z]/.test(value) || "At least one uppercase letter";
},
                   SpesicalCharters: (value) => {
  return /[@#$%^&*]/.test(value) || "Must contain one special character";
},
                 hasNumber:(value)=>{
                         return /\d/.test(value) || "must be content number";
                    },
                 }
                                })}
                            />

                            {errors.password && (
                                <span className="error-message">
                                    {errors.password.message}
                                </span>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="form-group">
                            <label>Confirm Password</label>

                            <input
                                type="password"
                                placeholder="Confirm your password"
                                {...register("confirmPassword", {
                                    required: "Please confirm your password",
                                    validate: (value) =>
                                        value === password ||
                                        "Passwords do not match",
                                })}
                            />

                            {errors.confirmPassword && (
                                <span className="error-message">
                                    {errors.confirmPassword.message}
                                </span>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting
                                ? "Creating Account..."
                                : "Create Account"}
                        </button>

                    </form>

                    <p className="signup-login-link">
                        Already have an account?
                        {" "}
                        <Link to="/login">Sign In</Link>
                    </p>

                </div>
            </div>

        </div>
    );
}

export default Signup;

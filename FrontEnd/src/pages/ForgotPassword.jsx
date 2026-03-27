import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSignIn, useAuth } from "@clerk/clerk-react";
import { User, Lock, ArrowRight, ShieldAlert, Mail, KeyRound } from "lucide-react";
import axios from "axios";
import BackButton from "../components/BackButton";

const BACKEND_URL = `http://${window.location.hostname}:5000/api`;

export default function ForgotPassword() {
    const { isLoaded, signIn, setActive } = useSignIn();
    const { signOut } = useAuth();
    const navigate = useNavigate();

    // Steps: 1 = Email, 2 = Verify Code + New Password
    const [step, setStep] = useState(1);

    // Form State
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // UI/Flow State
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Password Validation State
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isPasswordValid, setIsPasswordValid] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    const handlePasswordChange = (e) => {
        const pwd = e.target.value;
        setNewPassword(pwd);

        if (!pwd) {
            setIsPasswordValid(false);
            setPasswordError("");
            return;
        }
        if (/\s/.test(pwd)) {
            setIsPasswordValid(false);
            setPasswordError("Spaces are not allowed.");
            return;
        }
        if (pwd.length < 6) {
            setIsPasswordValid(false);
            setPasswordError("Must be at least 6 characters.");
            return;
        }
        if (!/[0-9]/.test(pwd)) {
            setIsPasswordValid(false);
            setPasswordError("Must contain at least 1 number.");
            return;
        }
        if (!/[!@#$%^&*(){}[\]<>?_=.,;:'"\/\\|`~+-]/.test(pwd)) {
            setIsPasswordValid(false);
            setPasswordError("Must contain at least 1 special character.");
            return;
        }

        setIsPasswordValid(true);
        setPasswordError("");
    };

    // --- API Handlers ---

    // STEP 1: Link legacy account and trigger Clerk Email
    async function handleSendResetEmail(e) {
        e.preventDefault();
        
        if (!isLoaded) return;
        
        setError("");
        setSuccess("");
        setIsLoading(true);

        try {
            // Force Clerk to log out if a stale session is active
            await signOut();
            
            // First, ensure the user exists in our legacy database & create a silent Clerk user if needed
            await axios.post(`${BACKEND_URL}/students/sync-clerk`, { email });

            // Next, trigger Clerk to send the password reset code
            const result = await signIn.create({
                strategy: "reset_password_email_code",
                identifier: email,
            });

            if (result.status === "needs_first_factor") {
                setSuccess("Reset code sent to your email!");
                setStep(2);
            } else {
                console.log("Unexpected Clerk Result:", result);
                setError("Something went wrong requesting the reset code.");
            }
        } catch (err) {
            console.error(err);
            // Prioritize backend API error messages over Clerk default ones
            setError("Clerk Err: " + JSON.stringify(err.errors || err.response?.data?.error || err));
        } finally {
            setIsLoading(false);
        }
    }

    // STEP 2: Verify Clerk Code and Push New Password to both Clerk and MongoDB
    async function handleResetPassword(e) {
        e.preventDefault();

        if (!isLoaded) return;

        setError("");
        setSuccess("");

        if (!isPasswordValid) {
            setError("Please enter a valid strong password.");
            return;
        }
        if (newPassword !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            // Verify the code and set the new password inside Clerk First
            const result = await signIn.attemptFirstFactor({
                strategy: "reset_password_email_code",
                code,
                password: newPassword,
            });

            if (result.status === "complete") {
                // If Clerk successfully updated the password, sync it to our legacy MongoDB database
                await axios.post(`${BACKEND_URL}/students/sync-password`, {
                    email,
                    newPassword
                });

                // Clear Clerk Session since they will login from the legacy portal
                await setActive({ session: null });

                setSuccess("Password reset successful!");
                setTimeout(() => navigate("/student/login"), 2000);
            } else {
                console.log("Unexpected Clerk Result during reset:", result);
                setError("Something went wrong updating the password.");
                setIsLoading(false);
            }
        } catch (err) {
            console.error(err);
            // Ensure friendly message for wrong OTP codes from Clerk
            if (err.errors?.[0]?.code === "form_code_incorrect") {
                setError("Incorrect verification code.");
            } else {
                setError(err.errors?.[0]?.message || err.response?.data?.error || "Reset failed");
            }
            setIsLoading(false);
        }
    }

    // --- Render Helpers ---

    return (
        <div style={styles.container} className="page-container">
            <BackButton to="/student/login" />
            <div style={styles.card} className="card-mobile glass-panel animate-slide-up">
                <div style={styles.header}>
                    <h1 style={styles.title}>Reset Password</h1>
                    <p style={styles.subtitle}>
                        {step === 1 && "Enter your registered email"}
                        {step === 2 && "Enter verification code and new password"}
                    </p>
                </div>

                <div style={styles.progressContainer}>
                    <div style={{ ...styles.progressLine, width: step === 1 ? '50%' : '100%' }}></div>
                </div>

                {/* STEP 1: REQUEST OTP (VIA CLERK) */}
                {step === 1 && (
                    <form onSubmit={handleSendResetEmail} style={styles.form}>
                        <div style={styles.section}>
                            <h3 style={styles.sectionTitle}>Account Verification</h3>
                            <div style={styles.inputGroup}>
                                <Mail size={18} color="rgba(255, 255, 255, 0.5)" style={styles.icon} />
                                <input
                                    type="email"
                                    placeholder="Registered Email Address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        {error && <div style={styles.error}>{error}</div>}

                        <button 
                            type="submit" 
                            disabled={isLoading || !email || !isLoaded} 
                            style={styles.button} 
                            className="btn-mobile"
                        >
                            {isLoading ? "Sending..." : "Send Request"}
                            {!isLoading && <ArrowRight size={18} />}
                        </button>
                    </form>
                )}

                {/* STEP 2: VERIFY CLERK OTP & SET NEW PASSWORD */}
                {step === 2 && (
                    <form onSubmit={handleResetPassword} style={styles.form}>
                        <div style={styles.section}>
                            <h3 style={styles.sectionTitle}>Verify Code</h3>
                            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', margin: '0 0 10px 0' }}>
                                Sent to: <strong>{email}</strong>
                            </p>
                            <div style={styles.inputGroup}>
                                <KeyRound size={18} color="rgba(255, 255, 255, 0.5)" style={styles.icon} />
                                <input
                                    type="text"
                                    placeholder="6-digit verification code"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    style={styles.input}
                                    required
                                />
                            </div>
                        </div>

                        <div style={{ ...styles.section, background: "rgba(59, 130, 246, 0.1)", borderColor: "rgba(59, 130, 246, 0.3)" }}>
                            <h3 style={{ ...styles.sectionTitle, color: "#93c5fd" }}>New Password</h3>
                            <div style={styles.inputGroup}>
                                <div style={{ position: "relative" }}>
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter New Password"
                                        value={newPassword}
                                        onChange={handlePasswordChange}
                                        style={{
                                            ...styles.input,
                                            paddingLeft: "15px",
                                            paddingRight: "40px",
                                            borderColor: newPassword ? (isPasswordValid ? "#10b981" : "#ef4444") : "rgba(255, 255, 255, 0.2)",
                                        }}
                                        required
                                    />
                                    <span
                                        onClick={() => setShowPassword(!showPassword)}
                                        style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "16px", color: "rgba(255, 255, 255, 0.5)" }}
                                    >
                                        {showPassword ? "🙈" : "👁️"}
                                    </span>
                                </div>
                                {newPassword && !isPasswordValid && (
                                    <small style={{ color: "#ef4444", marginTop: "5px", display: "block", fontSize: "12px" }}>
                                        {passwordError}
                                    </small>
                                )}
                                {!newPassword && (
                                    <small style={{ color: "rgba(255, 255, 255, 0.5)", marginTop: "5px", display: "block", fontSize: "12px" }}>
                                        At least 6 chars, 1 number, 1 special char
                                    </small>
                                )}
                            </div>

                            <div style={styles.inputGroup}>
                                <div style={{ position: "relative" }}>
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Confirm New Password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        style={{
                                            ...styles.input,
                                            paddingLeft: "15px",
                                            paddingRight: "40px",
                                            borderColor: confirmPassword ? (newPassword === confirmPassword ? "#10b981" : "#ef4444") : "rgba(255, 255, 255, 0.2)"
                                        }}
                                        required
                                    />
                                    <span
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        style={{ position: "absolute", right: "12px", top: "50%", transform: "translateY(-50%)", cursor: "pointer", fontSize: "16px", color: "rgba(255, 255, 255, 0.5)" }}
                                    >
                                        {showConfirmPassword ? "🙈" : "👁️"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {error && <div style={styles.error}>{error}</div>}
                        {success && <div style={styles.success}>{success}</div>}

                        <button
                            type="submit"
                            disabled={isLoading || !isLoaded || !isPasswordValid || newPassword !== confirmPassword || !code}
                            style={{ ...styles.button, opacity: (isLoading || !isPasswordValid || newPassword !== confirmPassword || !code) ? 0.6 : 1 }}
                            className="btn-mobile"
                        >
                            {isLoading ? "Saving..." : "Update Password"}
                            {!isLoading && <ArrowRight size={18} />}
                        </button>
                        
                        <div style={{ textAlign: "center", marginTop: "10px" }}>
                            <button 
                                type="button" 
                                onClick={handleSendResetEmail} 
                                style={{ background: 'none', border: 'none', color: '#93c5fd', cursor: 'pointer', fontSize: '13px' }}
                                disabled={isLoading}
                            >
                                Resend Code
                            </button>
                        </div>
                    </form>
                )}

                <Link to="/student/login" style={styles.backLink}>Cancel & Return to Login</Link>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0F172A 0%, #1E3A8A 100%)",
        fontFamily: "Inter, sans-serif",
        padding: "20px",
    },
    card: {
        width: "100%",
        maxWidth: "420px",
        padding: "35px",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        zIndex: 1,
    },
    header: {
        textAlign: "center",
        marginBottom: "20px",
    },
    title: {
        fontSize: "24px",
        fontWeight: "800",
        background: "linear-gradient(to right, #ffffff, #93c5fd)",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        margin: "0 0 6px 0",
    },
    subtitle: {
        color: "rgba(255, 255, 255, 0.7)",
        fontSize: "14px",
    },
    progressContainer: {
        width: '100%',
        height: '4px',
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: '2px',
        marginBottom: '25px',
        overflow: 'hidden'
    },
    progressLine: {
        height: '100%',
        backgroundColor: '#3b82f6',
        transition: 'width 0.3s ease'
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
    },
    section: {
        background: "rgba(255, 255, 255, 0.05)",
        padding: "15px",
        borderRadius: "12px",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        display: "flex",
        flexDirection: "column",
        gap: "10px"
    },
    sectionTitle: {
        fontSize: "12px",
        fontWeight: "700",
        textTransform: "uppercase",
        color: "rgba(255, 255, 255, 0.6)",
        marginBottom: "5px"
    },
    inputGroup: {
        position: "relative",
    },
    icon: {
        position: "absolute",
        left: "12px",
        top: "12px",
        zIndex: 1,
    },
    input: {
        width: "100%",
        padding: "10px 10px 10px 38px", // Default padding with icon
        borderRadius: "8px",
        border: "1px solid rgba(255, 255, 255, 0.2)",
        background: "rgba(255, 255, 255, 0.05)",
        color: "#ffffff",
        fontSize: "14px",
        outline: "none",
        boxSizing: 'border-box',
        transition: 'all 0.2s'
    },
    button: {
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "8px",
        width: "100%",
        padding: "12px",
        background: "linear-gradient(135deg, #3B82F6 0%, #2563EB 100%)",
        color: "white",
        border: "none",
        borderRadius: "8px",
        fontSize: "15px",
        fontWeight: "600",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s",
        marginTop: "10px"
    },
    error: {
        background: "rgba(239, 68, 68, 0.1)",
        color: "#fca5a5",
        border: "1px solid rgba(239, 68, 68, 0.3)",
        padding: "10px",
        borderRadius: "6px",
        fontSize: "13px",
        textAlign: "center",
    },
    success: {
        background: "rgba(16, 185, 129, 0.1)",
        color: "#6ee7b7",
        border: "1px solid rgba(16, 185, 129, 0.3)",
        padding: "10px",
        borderRadius: "6px",
        fontSize: "13px",
        textAlign: "center",
        marginTop: '10px'
    },
    backLink: {
        display: "block",
        textAlign: "center",
        marginTop: "20px",
        color: "rgba(255, 255, 255, 0.6)",
        textDecoration: "none",
        fontSize: "13px",
        fontWeight: "500",
        transition: "color 0.2s"
    },
};

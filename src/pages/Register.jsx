import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { toast } from "sonner";
import { useAuth } from "./AuthContext.jsx";
import { registerUser } from "../api/axios.js";
import { CheckCircle, Eye, EyeOff, XCircle, Bus } from "lucide-react";

function Register() {
    const { register } = useAuth();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [emailTouched, setEmailTouched] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("passenger");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const ctx = gsap.context(() => {
            const tl = gsap.timeline();
            tl.from(".register-card", {
                duration: 0.6, opacity: 0, y: 40, ease: "power2.out"
            }).from(".register-card > *", {
                duration: 0.4, opacity: 0, y: 20, stagger: 0.06, ease: "power2.out"
            }, "-=0.3");
        });
        return () => ctx.revert();
    }, []);

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    const passwordChecks = [
        { label: "8+ characters", passed: password.length >= 8 },
        { label: "One uppercase letter", passed: /[A-Z]/.test(password) },
        { label: "One number", passed: /[0-9]/.test(password) },
        { label: "One special character", passed: /[^A-Za-z0-9]/.test(password) },
    ];
    const allChecksPassed = passwordChecks.every(c => c.passed);

    const handleRegister = async () => {
        if (!isValidEmail) {
            setError("Please enter a valid email address.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }
        try {
            setError("");
            setLoading(true);
            const data = await registerUser(name, email, password, role);

            register(data.token, data.user.role, data.user);
            toast.success("Account created successfully!");

            const redirectMap = { admin: "/admin", driver: "/driver", passenger: "/dashboard" };
            navigate(redirectMap[data.user.role] || "/dashboard");
        } catch (err) {
            if (err.response) setError(err.response.data.message || "Registration failed, try again.");
            else if (err.request) setError("Cannot reach server, check your connection.");
            else setError("Something went wrong, try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register min-h-screen bg-gradient-to-br from-teal-50 to-emerald-100 flex items-center justify-center p-4">
            <div className="register-card bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
                <div className="flex items-center gap-2 mb-3">
                    <div className="bg-teal-600 p-2 rounded-lg">
                        <Bus className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">Transit<span className="text-teal-600">Go</span></h1>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-1">Create Account</h2>
                <p className="text-gray-500 text-sm mb-6">Fill in your details to get started</p>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3 mb-4">
                        {error}
                    </div>
                )}

                <div className="mb-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">Full Name</label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); if (!emailTouched) setEmailTouched(true); }}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                    />
                    {emailTouched && email.length > 0 && !isValidEmail && (
                        <p className="text-xs text-red-500 mt-1">Enter a valid email address</p>
                    )}
                </div>

                <div className="mb-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">I am a</label>
                    <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
                    >
                        <option value="passenger">Passenger</option>
                        <option value="driver">Driver</option>
                    </select>
                </div>

                <div className="relative mb-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">Password</label>
                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all pr-10"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-9 text-gray-400 hover:text-teal-600"
                    >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>

                {password && (
                    <div className="mb-4 grid grid-cols-2 gap-x-3 gap-y-1.5">
                        {passwordChecks.map((check) => (
                            <div key={check.label} className={`flex items-center gap-1.5 text-xs font-medium ${check.passed ? "text-teal-600" : "text-gray-400"}`}>
                                {check.passed ? <CheckCircle className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                                <span>{check.label}</span>
                            </div>
                        ))}
                    </div>
                )}

                <div className="relative mb-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">Confirm Password</label>
                    <input
                        type={showConfirm ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all pr-10"
                    />
                    <button
                        type="button"
                        onClick={() => setShowConfirm(!showConfirm)}
                        className="absolute right-3 top-9 text-gray-400 hover:text-teal-600"
                    >
                        {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>

                {confirmPassword && (
                    <div className={`flex items-center gap-1.5 text-xs mb-4 font-medium ${password === confirmPassword ? "text-teal-600" : "text-red-500"}`}>
                        {password === confirmPassword ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                        <span>{password === confirmPassword ? "Passwords match" : "Passwords do not match"}</span>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleRegister}
                    disabled={loading || !name || !isValidEmail || !allChecksPassed || password !== confirmPassword}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:bg-teal-300 disabled:cursor-not-allowed"
                >
                    {loading ? "Creating Account..." : "Create Account"}
                </button>

                <p className="text-center text-sm text-gray-600 mt-6">
                    Already have an account?{" "}
                    <Link to="/login" className="text-teal-600 font-semibold hover:underline">Sign In</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
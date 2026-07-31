import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import gsap from "gsap";
import { toast } from "sonner";
import { loginUser } from "../api/axios";
import { Eye, EyeOff, Bus } from "lucide-react";
import { useAuth } from "./AuthContext";

export const Login = () => {
    const { login } = useAuth();
    const [rememberMe, setRememberMe] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [emailTouched, setEmailTouched] = useState(false);
    const navigate = useNavigate();

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

 useEffect(() => {
    const ctx = gsap.context(() => {
        const tl = gsap.timeline();
        tl.from(".login-card", {
            duration: 0.6,
            opacity: 0,
            y: 40,
            ease: "power2.out"
        }).from(".login-card > *", {
            duration: 0.4,
            opacity: 0,
            y: 20,
            stagger: 0.08,
            ease: "power2.out"
        }, "-=0.3");
    });

    return () => ctx.revert(); 
}, []);

    const handleLogin = async () => {
        try {
            setError("");
            setLoading(true);
            const data = await loginUser(email, password);

            login(data.token, data.user.role, data.user, rememberMe);
            toast.success('Logged in successfully!');

            const redirectMap = { admin: "/admin", driver: "/driver", passenger: "/dashboard" };
            navigate(redirectMap[data.user.role] || "/dashboard");
        } catch (err) {
            if (err.response) setError(err.response.data.message || "Invalid email or password");
            else if (err.request) setError("Cannot reach server, check your connection.");
            else setError("Something went wrong, try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login min-h-screen bg-gradient-to-br from-teal-50 to-emerald-100 flex items-center justify-center p-4">
            <div className="login-card bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
                <div className="flex items-center gap-2 mb-3">
                    <div className="bg-teal-600 p-2 rounded-lg">
                        <Bus className="w-6 h-6 text-white" />
                    </div>
                    <h1 className="text-xl font-bold text-gray-800">Transist<span className="text-teal-600">Go</span></h1>
                </div>

                <h2 className="text-2xl font-bold text-gray-800 mb-1">Welcome Back</h2>
                <p className="text-gray-500 text-sm mb-6">Sign in to book and track your ride</p>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3 mb-4">
                        {error}
                    </div>
                )}

                <div className="mb-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                        Email
                    </label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); if (!emailTouched) setEmailTouched(true); }}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm
                        outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all"
                    />
                    {emailTouched && email.length > 0 && !isValidEmail && (
                        <p className="text-xs text-red-500 mt-1">Enter a valid email address</p>
                    )}
                </div>

                <div className="relative mb-4">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500 mb-1">
                        Password
                    </label>
                    <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 text-sm
                        outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-all pr-10"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-9 text-gray-400 hover:text-teal-600"
                    >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                </div>

                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="rememberMe"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="w-4 h-4 accent-teal-600"
                        />
                        <label htmlFor="rememberMe" className="text-sm text-gray-600">Remember me</label>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleLogin}
                    disabled={loading}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold
                    transition-colors duration-300 py-3 rounded-lg disabled:opacity-60"
                >
                    {loading ? "Signing In..." : "Sign In"}
                </button>

                <p className="text-center text-sm text-gray-600 mt-6">
                    New to TransitGo?{" "}
                    <Link to="/register" className="text-teal-600 font-semibold hover:underline">Sign Up</Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
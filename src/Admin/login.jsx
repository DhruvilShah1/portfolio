
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ShieldCheck,
    Lock,
    Mail,
    Eye,
    EyeOff,
    ArrowRight,
    Activity
} from "lucide-react";

const Login = () => {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");

        if (!email.trim() || !password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(
                `${import.meta.env.VITE_BACKEND_URL}/api/admin/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email.trim().toLowerCase(),
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }

            if (!data.token) {
                throw new Error("Authentication token not received.");
            }

            localStorage.setItem("adminToken", data.token);

            localStorage.setItem(
                "adminData",
                JSON.stringify(data.admin)
            );

            navigate("/visitor", { replace: true });

        } catch (err) {
            setError(
                err.message || "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#080b14] flex items-center justify-center px-4 py-10 relative overflow-hidden">

            {/* Background Effects */}
            <div className="absolute w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full -top-20 -left-20" />

            <div className="absolute w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full -bottom-20 -right-20" />

            <div className="relative w-full max-w-md">

                {/* Logo */}
                <div className="text-center mb-8">

                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-400/20 mb-5">
                        <ShieldCheck
                            size={34}
                            className="text-blue-400"
                        />
                    </div>

                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        Admin Portal
                    </h1>

                    <p className="text-gray-400 mt-2 text-sm">
                        Secure access to your visitor analytics
                    </p>

                </div>

                {/* Login Card */}
                <div className="bg-white/[0.04] border border-white/10 backdrop-blur-2xl rounded-3xl p-7 sm:p-9 shadow-2xl">

                    <div className="mb-7">
                        <h2 className="text-xl font-semibold text-white">
                            Welcome back
                        </h2>

                        <p className="text-sm text-gray-400 mt-1">
                            Sign in to continue to your dashboard.
                        </p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-5">

                        {/* Email */}
                        <div>
                            <label className="block text-sm text-gray-300 mb-2">
                                Email Address
                            </label>

                            <div className="relative">

                                <Mail
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                                />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    autoComplete="email"
                                    required
                                    className="w-full h-12 bg-[#111827] border border-white/10 rounded-xl pl-12 pr-4 text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                                />

                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm text-gray-300 mb-2">
                                Password
                            </label>

                            <div className="relative">

                                <Lock
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
                                />

                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    className="w-full h-12 bg-[#111827] border border-white/10 rounded-xl pl-12 pr-12 text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>

                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-600/20 disabled:opacity-60 disabled:cursor-not-allowed"
                        >

                            {loading ? (
                                <>
                                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight size={18} />
                                </>
                            )}

                        </button>

                    </form>

                    {/* Security Footer */}
                    <div className="mt-7 pt-6 border-t border-white/10 flex items-center justify-center gap-2 text-xs text-gray-500">
                        <Lock size={13} />
                        Protected administrator access
                    </div>

                </div>

                {/* Bottom Footer */}
                <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-500">
                    <Activity size={14} className="text-green-400" />
                    Secure Visitor Analytics
                </div>

            </div>
        </div>
    );
};

export default Login;

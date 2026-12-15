
import { Lock, Eye, EyeOff, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../configs/api";

const ResetPassword = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const resetToken = location.state?.resetToken || "";

    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!resetToken) {
            navigate("/forgot-password", { replace: true });
        }
    }, [resetToken, navigate]);

    const passwordValid =
        newPassword.length >= 8 &&
        /[A-Z]/.test(newPassword) &&
        /[a-z]/.test(newPassword) &&
        /\d/.test(newPassword) &&
        /[^A-Za-z0-9]/.test(newPassword);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!passwordValid) {
            toast.error(
                "Use 8 characters with uppercase, lowercase, number and special character."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        try {
            setLoading(true);

            const { data } = await api.post(
                "/api/users/reset-password",
                {
                    resetToken,
                    newPassword,
                    confirmPassword
                }
            );

            toast.success(data.message);

            navigate("/?state=login", { replace: true });

        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                "Unable to reset password"
            );
        } finally {
            setLoading(false);
        }
    };

    if (!resetToken) return null;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
            <form
                onSubmit={handleSubmit}
                className="sm:w-[440px] w-full text-center border border-gray-300/60 rounded-2xl px-8 py-9 bg-white"
            >
                <div className="flex justify-center mb-4">
                    <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-50">
                        <CheckCircle className="text-green-500" size={26} />
                    </div>
                </div>

                <h1 className="text-gray-900 text-3xl font-medium">
                    Create New Password
                </h1>

                <p className="text-gray-500 text-sm mt-2">
                    Choose a strong password for your account.
                </p>

                <div className="flex items-center mt-7 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 pr-4 gap-3">
                    <Lock size={14} color="#6B7280" />

                    <input
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New Password"
                        className="w-full h-full outline-none border-none bg-transparent text-sm"
                        autoComplete="new-password"
                        required
                    />

                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="text-gray-500"
                        aria-label="Toggle password visibility"
                    >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>

                <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 pr-4 gap-3">
                    <Lock size={14} color="#6B7280" />

                    <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Confirm New Password"
                        className="w-full h-full outline-none border-none bg-transparent text-sm"
                        autoComplete="new-password"
                        required
                    />

                    <button
                        type="button"
                        onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="text-gray-500"
                        aria-label="Toggle confirm password visibility"
                    >
                        {showConfirmPassword
                            ? <EyeOff size={16} />
                            : <Eye size={16} />}
                    </button>
                </div>

                <div className="text-left text-xs text-gray-500 mt-4 space-y-1">
                    <p className={newPassword.length >= 8 ? "text-green-600" : ""}>
                        • At least 8 characters
                    </p>
                    <p className={/[A-Z]/.test(newPassword) ? "text-green-600" : ""}>
                        • One uppercase letter
                    </p>
                    <p className={/[a-z]/.test(newPassword) ? "text-green-600" : ""}>
                        • One lowercase letter
                    </p>
                    <p className={/\d/.test(newPassword) ? "text-green-600" : ""}>
                        • One number
                    </p>
                    <p className={/[^A-Za-z0-9]/.test(newPassword) ? "text-green-600" : ""}>
                        • One special character
                    </p>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-6 w-full h-12 rounded-full text-white bg-green-500 hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                    {loading ? "Updating Password..." : "Reset Password"}
                </button>
            </form>
        </div>
    );
};

export default ResetPassword;


import { Mail, ArrowLeft, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../configs/api";

const ForgotPassword = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const normalizedEmail = email.trim().toLowerCase();

        if (!normalizedEmail) {
            toast.error("Please enter your email address");
            return;
        }

        try {
            setLoading(true);

            const { data } = await api.post(
                "/api/users/forgot-password",
                { email: normalizedEmail }
            );

            toast.success(data.message);

            navigate("/verify-otp", {
                state: { email: normalizedEmail }
            });

        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                "Unable to send OTP. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
            <form
                onSubmit={handleSubmit}
                className="sm:w-[440px] w-full text-center border border-gray-300/60 rounded-2xl px-8 py-9 bg-white"
            >
                <div className="flex justify-center mb-4">
                    <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-50">
                        <LockKeyhole className="text-green-500" size={26} />
                    </div>
                </div>

                <h1 className="text-gray-900 text-3xl font-medium">
                    Forgot Password?
                </h1>

                <p className="text-gray-500 text-sm mt-2">
                    Enter your registered email address to receive a verification code.
                </p>

                <div className="flex items-center mt-7 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-3">
                    <Mail size={15} color="#6B7280" />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email id"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-full outline-none border-none bg-transparent text-sm"
                        autoComplete="email"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-5 w-full h-12 rounded-full text-white bg-green-500 hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                    {loading ? "Sending OTP..." : "Send OTP"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/?state=login")}
                    className="flex items-center justify-center gap-2 mx-auto mt-6 text-sm text-green-500 hover:underline"
                >
                    <ArrowLeft size={15} />
                    Back to Login
                </button>
            </form>
        </div>
    );
};

export default ForgotPassword;

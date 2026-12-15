
import { ArrowLeft, MailCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../configs/api";

const VerifyOTP = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email || "";

    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [seconds, setSeconds] = useState(60);

    useEffect(() => {
        if (!email) {
            navigate("/forgot-password", { replace: true });
        }
    }, [email, navigate]);

    useEffect(() => {
        if (seconds <= 0) return;

        const timer = setTimeout(() => {
            setSeconds((previous) => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [seconds]);

    const handleVerify = async (e) => {
        e.preventDefault();

        if (!/^\d{6}$/.test(otp)) {
            toast.error("Please enter a valid 6-digit OTP");
            return;
        }

        try {
            setLoading(true);

            const { data } = await api.post(
                "/api/users/verify-reset-otp",
                { email, otp }
            );

            toast.success(data.message);

            navigate("/reset-password", {
                state: { resetToken: data.resetToken }
            });

        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                "OTP verification failed"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (seconds > 0 || resending) return;

        try {
            setResending(true);

            const { data } = await api.post(
                "/api/users/forgot-password",
                { email }
            );

            setSeconds(60);
            setOtp("");
            toast.success(data.message);

        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                "Unable to resend OTP"
            );

            if (error?.response?.status === 429) {
                setSeconds(60);
            }
        } finally {
            setResending(false);
        }
    };

    if (!email) return null;

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">
            <form
                onSubmit={handleVerify}
                className="sm:w-[440px] w-full text-center border border-gray-300/60 rounded-2xl px-8 py-9 bg-white"
            >
                <div className="flex justify-center mb-4">
                    <div className="flex items-center justify-center w-14 h-14 rounded-full bg-green-50">
                        <MailCheck className="text-green-500" size={26} />
                    </div>
                </div>

                <h1 className="text-gray-900 text-3xl font-medium">
                    Verify Your Email
                </h1>

                <p className="text-gray-500 text-sm mt-2">
                    Enter the 6-digit verification code sent to
                </p>

                <p className="text-gray-700 text-sm font-medium mt-1 break-all">
                    {email}
                </p>

                <div className="mt-7">
                    <input
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={otp}
                        onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        placeholder="Enter 6-digit OTP"
                        className="w-full h-12 px-5 text-center tracking-[8px] text-lg border border-gray-300/80 rounded-full outline-none focus:border-green-500"
                        required
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading || otp.length !== 6}
                    className="mt-5 w-full h-12 rounded-full text-white bg-green-500 hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                    {loading ? "Verifying..." : "Verify OTP"}
                </button>

                <div className="mt-5 text-sm text-gray-500">
                    Didn't receive the code?{" "}
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={seconds > 0 || resending}
                        className="text-green-500 hover:underline disabled:text-gray-400 disabled:no-underline"
                    >
                        {resending
                            ? "Sending..."
                            : seconds > 0
                                ? `Resend in ${seconds}s`
                                : "Resend OTP"}
                    </button>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    className="flex items-center justify-center gap-2 mx-auto mt-6 text-sm text-green-500 hover:underline"
                >
                    <ArrowLeft size={15} />
                    Change Email
                </button>
            </form>
        </div>
    );
};

export default VerifyOTP;

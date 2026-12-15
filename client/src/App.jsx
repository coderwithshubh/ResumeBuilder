
import { Route, Routes } from "react-router-dom";
import { useEffect } from "react";

import Home from "./pages/Home";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import ResumeBuilder from "./pages/ResumeBuilder";
import Preview from "./pages/Preview";

import ForgotPassword from "./pages/ForgotPassword";
import VerifyOTP from "./pages/VerifyOTP";
import ResetPassword from "./pages/ResetPassword";

import { useDispatch } from "react-redux";
import api from "./configs/api";
import { login, setLoading } from "./app/features/authSlice";
import { Toaster } from "react-hot-toast";

const App = () => {
    const dispatch = useDispatch();

    const getUserData = async () => {
        const token = localStorage.getItem("token");

        try {
            if (token) {
                const { data } = await api.get(
                    "/api/users/data",
                    {
                        headers: {
                            Authorization: token
                        }
                    }
                );

                if (data.user) {
                    dispatch(login({
                        token,
                        user: data.user
                    }));
                }
            }
        } catch (error) {
            console.error("User authentication error:", error.message);

            if (
                error?.response?.status === 401 ||
                error?.response?.status === 403
            ) {
                localStorage.removeItem("token");
            }
        } finally {
            dispatch(setLoading(false));
        }
    };

    useEffect(() => {
        getUserData();
    }, []);

    return (
        <>
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000
                }}
            />

            <Routes>
                {/* Existing Routes */}
                <Route path="/" element={<Home />} />

                <Route path="/app" element={<Layout />}>
                    <Route index element={<Dashboard />} />
                    <Route
                        path="builder/:resumeId"
                        element={<ResumeBuilder />}
                    />
                </Route>

                <Route
                    path="/view/:resumeId"
                    element={<Preview />}
                />

                {/* Forgot Password Routes */}
                <Route
                    path="/forgot-password"
                    element={<ForgotPassword />}
                />

                <Route
                    path="/verify-otp"
                    element={<VerifyOTP />}
                />

                <Route
                    path="/reset-password"
                    element={<ResetPassword />}
                />
            </Routes>
        </>
    );
};

export default App;

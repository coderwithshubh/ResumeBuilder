
import { Lock, Mail, User2Icon } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { login } from "../app/features/authSlice";
import api from "../configs/api";
import toast from "react-hot-toast";

const Login = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const query = new URLSearchParams(window.location.search);
    const urlState = query.get("state");

    const [state, setState] = useState(
        urlState === "register" ? "register" : "login"
    );

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);

            const { data } = await api.post(
                `/api/users/${state}`,
                formData
            );

            dispatch(login(data));
            localStorage.setItem("token", data.token);

            toast.success(data.message);

        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error.message ||
                "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const toggleState = () => {
        setState(prev =>
            prev === "login" ? "register" : "login"
        );
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 px-4">

            <form
                onSubmit={handleSubmit}
                className="sm:w-[400px] w-full text-center border border-gray-300/60 rounded-2xl px-8 bg-white"
            >
                <h1 className="text-gray-900 text-3xl mt-10 font-medium">
                    {state === "login" ? "Login" : "Sign up"}
                </h1>

                <p className="text-gray-500 text-sm mt-2">
                    Please {state} to continue
                </p>

                {state !== "login" && (
                    <div className="flex items-center mt-6 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                        <User2Icon size={16} color="#6B7280" />

                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            className="w-full border-none outline-none ring-0 bg-transparent text-sm"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>
                )}

                <div className="flex items-center w-full mt-4 bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                    <Mail size={15} color="#6B7280" />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email id"
                        className="w-full border-none outline-none ring-0 bg-transparent text-sm"
                        value={formData.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                    />
                </div>

                <div className="flex items-center mt-4 w-full bg-white border border-gray-300/80 h-12 rounded-full overflow-hidden pl-6 gap-2">
                    <Lock size={15} color="#6B7280" />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        className="w-full border-none outline-none ring-0 bg-transparent text-sm"
                        value={formData.password}
                        onChange={handleChange}
                        autoComplete={
                            state === "login"
                                ? "current-password"
                                : "new-password"
                        }
                        required
                    />
                </div>

                {state === "login" && (
                    <div className="mt-4 text-left">
                        <button
                            type="button"
                            onClick={() => navigate("/forgot-password")}
                            className="text-sm text-green-500 hover:underline"
                        >
                            Forgot password?
                        </button>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="mt-5 w-full h-11 rounded-full text-white bg-green-500 hover:opacity-90 transition-opacity disabled:opacity-60"
                >
                    {loading
                        ? "Please wait..."
                        : state === "login"
                            ? "Login"
                            : "Sign up"}
                </button>

                <p className="text-gray-500 text-sm mt-3 mb-11">
                    {state === "login"
                        ? "Don't have an account?"
                        : "Already have an account?"}

                    {" "}

                    <button
                        type="button"
                        onClick={toggleState}
                        className="text-green-500 hover:underline"
                    >
                        {state === "login" ? "click here" : "Login"}
                    </button>
                </p>
            </form>
        </div>
    );
};

export default Login;

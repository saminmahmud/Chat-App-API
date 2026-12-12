import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { useLoginMutation } from "../redux/features/authFeatures";
import { normalizeApiError } from "../utils/normalizeApiError";
import FieldErrors from "../components/common/FieldErrors";
import PasswordInput from "../components/common/PasswordInput";

export default function Login() {
    const navigate = useNavigate();

    const [login, { isLoading }] = useLoginMutation();

    const [data, setData] = useState({
        login: "",
        password: "",
    });

    const [fieldErrors, setFieldErrors] = useState({});
    const [formErrors, setFormErrors] = useState([]);

    // Handle input changes
    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setData((prev) => ({
            ...prev,
            [name]: value,
        }));

        // Clear existing field errors
        setFieldErrors((prev) => ({
            ...prev,
            [name]: [],
        }));

        setFormErrors([]);
    };

    // Client-side validation
    const validateForm = () => {
        const errors = {};

        if (!data.login.trim()) {
            errors.login = ["Username or email is required."];
        }

        if (!data.password) {
            errors.password = ["Password is required."];
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    // Handle login
    const handleLogin = async (e) => {
        e.preventDefault();

        if (isLoading) return;

        setFieldErrors({});
        setFormErrors([]);

        if (!validateForm()) return;

        try {
            await login({
                login: data.login.trim(),
                password: data.password,
            }).unwrap();

            toast.success("Logged in successfully!");

            setData({
                login: "",
                password: "",
            });

            navigate("/chat", { replace: true });

        } catch (err) {
            const error = normalizeApiError(err);

            const knownFields = {};
            const otherErrors = [...error.formErrors];

            Object.entries(error.fieldErrors).forEach(
                ([field, messages]) => {
                    if (["login", "password"].includes(field)) {
                        knownFields[field] = messages;
                    } else {
                        otherErrors.push(...messages);
                    }
                }
            );

            setFieldErrors(knownFields);
            setFormErrors(otherErrors);

            if (error.globalError) {
                toast.error(error.globalError);
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-6">
            <div className="w-full max-w-[400px]">
                {/* Logo */}
                <Link
                    to="/"
                    className="flex justify-center items-center gap-3 mb-6"
                >
                    <span className="w-9 h-9 rounded-full bg-brand grid place-items-center">
                        <svg
                            className="w-5 h-5"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M12 2C6.5 2 2 6.1 2 11.3c0 2.9 1.4 5.4 3.6 7.1V22l3.3-1.8c1 .3 2 .4 3.1.4 5.5 0 10-4.1 10-9.3S17.500 2 12 2z" />
                        </svg>
                    </span>

                    <span className="text-2xl font-extrabold">
                        Talk
                    </span>
                </Link>

                {/* Login form */}
                <form
                    id="login-form"
                    noValidate
                    onSubmit={handleLogin}
                    aria-busy={isLoading}
                    className="bg-panel rounded-2xl border
                        border-white/10 shadow-2xl p-6 space-y-4"
                >
                    {/* Heading */}
                    <div>
                        <h1 className="text-xl font-bold">
                            Log in
                        </h1>

                        <p className="text-sm text-muted mt-1">
                            Welcome back! Enter your details to continue.
                        </p>
                    </div>

                    {/* Form-level errors */}
                    {formErrors.length > 0 && (
                        <div
                            role="alert"
                            className="text-sm text-red-400 bg-red-500/10
                                border border-red-500/30 rounded-lg
                                px-3 py-2 space-y-1"
                        >
                            {formErrors.map((error, index) => (
                                <p key={index}>{error}</p>
                            ))}
                        </div>
                    )}

                    {/* Username or Email */}
                    <div>
                        <label
                            htmlFor="login"
                            className="block text-sm font-medium mb-1.5"
                        >
                            Username or Email
                        </label>

                        <input
                            id="login"
                            name="login"
                            type="text"
                            value={data.login}
                            onChange={handleInputChange}
                            autoComplete="username"
                            placeholder="Enter username or email"
                            disabled={isLoading}
                            aria-invalid={!!fieldErrors.login?.length}
                            aria-describedby={
                                fieldErrors.login?.length
                                    ? "login-error"
                                    : undefined
                            }
                            className={`w-full h-12 bg-hover rounded-lg
                                px-4 text-[15px] outline-none
                                placeholder:text-muted focus:ring-2
                                disabled:opacity-60
                                ${
                                    fieldErrors.login?.length
                                        ? "ring-1 ring-red-500 focus:ring-red-500"
                                        : "focus:ring-brand"
                                }`}
                        />

                        <FieldErrors
                            id="login-error"
                            errors={fieldErrors.login}
                        />
                    </div>

                    {/* Password */}
                    <PasswordInput
                        name="password"
                        label="Password"
                        value={data.password}
                        onChange={handleInputChange}
                        errors={fieldErrors.password}
                        disabled={isLoading}
                        autoComplete="current-password"
                        labelAction={
                            <Link
                                to="/forgot-password"
                                className="text-sm text-brand hover:underline"
                            >
                                Forgot password?
                            </Link>
                        }
                    />

                    {/* Submit button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-12 rounded-lg bg-brand
                            font-semibold hover:brightness-110
                            disabled:opacity-60 disabled:cursor-not-allowed
                            flex items-center justify-center gap-2"
                    >
                        {isLoading && (
                            <span
                                aria-hidden="true"
                                className="w-5 h-5 rounded-full
                                    border-2 border-white/30
                                    border-t-white animate-spin"
                            />
                        )}

                        {isLoading ? "Logging in..." : "Log in"}
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-3 text-xs text-muted">
                        <span className="flex-1 h-px bg-white/10" />
                        OR
                        <span className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Register */}
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => navigate("/register")}
                        className="w-full h-12 rounded-lg bg-hover
                            font-semibold hover:brightness-125
                            disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        Create new account
                    </button>
                </form>

                {/* Back to home */}
                <p className="text-center text-sm text-muted mt-5">
                    <Link to="/" className="hover:text-white">
                        ← Back to home
                    </Link>
                </p>
            </div>
        </div>
    );
}
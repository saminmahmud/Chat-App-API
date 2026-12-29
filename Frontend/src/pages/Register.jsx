import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useRegisterMutation } from "../redux/features/authFeatures";
import toast from "react-hot-toast";

import { normalizeApiError } from "../utils/normalizeApiError";
import FieldErrors from "../components/common/FieldErrors";
import PasswordInput from "../components/common/PasswordInput";

export default function Register() {
    const navigate = useNavigate();

    const [register, { isLoading }] = useRegisterMutation();

    const [data, setData] = useState({
        email: "",
        password1: "",
        password2: "",
        first_name: "",
        last_name: "",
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

        // Clear existing field error
        setFieldErrors((prev) => ({
            ...prev,
            [name]: [],
            ...(name === "password1" ? { password2: [] } : {}),
        }));

        setFormErrors([]);
    };

    // Client-side validation
    const validateForm = () => {
        const errors = {};

        if (!data.first_name.trim()) {
            errors.first_name = ["First name is required."];
        }

        if (!data.last_name.trim()) {
            errors.last_name = ["Last name is required."];
        }

        if (!data.email.trim()) {
            errors.email = ["Email is required."];
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
            errors.email = ["Enter a valid email address."];
        }

        if (!data.password1) {
            errors.password1 = ["Password is required."];
        }

        if (!data.password2) {
            errors.password2 = ["Please confirm your password."];
        } else if (data.password1 !== data.password2) {
            errors.password2 = ["Passwords do not match."];
        }

        setFieldErrors(errors);

        return Object.keys(errors).length === 0;
    };

    // Handle registration
    const handleRegister = async (e) => {
        e.preventDefault();

        if (isLoading) return;

        setFieldErrors({});
        setFormErrors([]);

        if (!validateForm()) return;

        try {
            await register({
                ...data,
                email: data.email.trim(),
            }).unwrap();

            toast.success(
                "Account created successfully. Please check your email to confirm your account."
            );

            setData({
                email: "",
                first_name: "",
                last_name: "",
                password1: "",
                password2: "",
            });

            navigate("/login", { replace: true });

        } catch (err) {
            const error = normalizeApiError(err);

            const knownFields = {};
            const otherErrors = [...error.formErrors];

            Object.entries(error.fieldErrors).forEach(
                ([field, messages]) => {
                    if (["email", "password1", "password2", "first_name", "last_name"].includes(field)) {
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

                {/* Registration form */}
                <form
                    id="register-form"
                    noValidate
                    onSubmit={handleRegister}
                    aria-busy={isLoading}
                    className="bg-panel rounded-2xl border
                        border-white/10 shadow-2xl p-6 space-y-4"
                >
                    {/* Heading */}
                    <div>
                        <h1 className="text-xl font-bold">
                            Register
                        </h1>

                        <p className="text-sm text-muted mt-1">
                            Create your account and get started.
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

                    {/* First Name & Last Name */}
                    <div className="grid grid-cols-2 gap-3">
                        {/* First Name */}
                        <div>
                            <label
                                htmlFor="first_name"
                                className="block text-sm font-medium mb-1.5"
                            >
                                First Name
                            </label>

                            <input
                                id="first_name"
                                type="text"
                                name="first_name"
                                value={data.first_name}
                                onChange={handleInputChange}
                                autoComplete="given-name"
                                placeholder="First name"
                                disabled={isLoading}
                                aria-invalid={!!fieldErrors.first_name?.length}
                                aria-describedby={
                                    fieldErrors.first_name?.length
                                        ? "first-name-error"
                                        : undefined
                                }
                                className={`w-full h-12 bg-hover rounded-lg
                                    px-4 text-[15px] outline-none
                                    placeholder:text-muted focus:ring-2
                                    disabled:opacity-60
                                    ${
                                        fieldErrors.first_name?.length
                                            ? "ring-1 ring-red-500 focus:ring-red-500"
                                            : "focus:ring-brand"
                                    }`}
                            />

                            <FieldErrors
                                id="first-name-error"
                                errors={fieldErrors.first_name}
                            />
                        </div>

                        {/* Last Name */}
                        <div>
                            <label
                                htmlFor="last_name"
                                className="block text-sm font-medium mb-1.5"
                            >
                                Last Name
                            </label>

                            <input
                                id="last_name"
                                type="text"
                                name="last_name"
                                value={data.last_name}
                                onChange={handleInputChange}
                                autoComplete="family-name"
                                placeholder="Last name"
                                disabled={isLoading}
                                aria-invalid={!!fieldErrors.last_name?.length}
                                aria-describedby={
                                    fieldErrors.last_name?.length
                                        ? "last-name-error"
                                        : undefined
                                }
                                className={`w-full h-12 bg-hover rounded-lg
                                    px-4 text-[15px] outline-none
                                    placeholder:text-muted focus:ring-2
                                    disabled:opacity-60
                                    ${
                                        fieldErrors.last_name?.length
                                            ? "ring-1 ring-red-500 focus:ring-red-500"
                                            : "focus:ring-brand"
                                    }`}
                            />

                            <FieldErrors
                                id="last-name-error"
                                errors={fieldErrors.last_name}
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium mb-1.5"
                        >
                            Email
                        </label>

                        <input
                            id="email"
                            type="email"
                            name="email"
                            value={data.email}
                            onChange={handleInputChange}
                            autoComplete="email"
                            placeholder="abc@gmail.com"
                            disabled={isLoading}
                            aria-invalid={!!fieldErrors.email?.length}
                            aria-describedby={
                                fieldErrors.email?.length
                                    ? "email-error"
                                    : undefined
                            }
                            className={`w-full h-12 bg-hover rounded-lg
                                px-4 text-[15px] outline-none
                                placeholder:text-muted focus:ring-2
                                disabled:opacity-60
                                ${
                                    fieldErrors.email?.length
                                        ? "ring-1 ring-red-500 focus:ring-red-500"
                                        : "focus:ring-brand"
                                }`}
                        />

                        <FieldErrors
                            id="email-error"
                            errors={fieldErrors.email}
                        />
                    </div>

                    {/* Password */}
                    <PasswordInput
                        name="password1"
                        label="Password"
                        value={data.password1}
                        onChange={handleInputChange}
                        errors={fieldErrors.password1}
                        disabled={isLoading}
                    />

                    {/* Confirm password */}
                    <PasswordInput
                        name="password2"
                        label="Confirm Password"
                        value={data.password2}
                        onChange={handleInputChange}
                        errors={fieldErrors.password2}
                        disabled={isLoading}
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

                        {isLoading ? "Creating account..." : "Register"}
                    </button>

                    {/* Divider */}
                    <div className="flex items-center gap-3 text-xs text-muted">
                        <span className="flex-1 h-px bg-white/10" />
                        OR
                        <span className="flex-1 h-px bg-white/10" />
                    </div>

                    {/* Login */}
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={() => navigate("/login")}
                        className="w-full h-12 rounded-lg bg-hover
                            font-semibold hover:brightness-125
                            disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        Login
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
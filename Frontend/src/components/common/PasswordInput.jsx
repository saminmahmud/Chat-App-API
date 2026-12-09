import { useState } from "react";
import FieldErrors from "./FieldErrors";

export default function PasswordInput({
    name,
    label,
    value,
    onChange,
    errors = [],
    disabled = false,
    autoComplete = "new-password",
    labelAction = null,
}) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div>
            <div className="flex justify-between items-center mb-1.5">
                <label
                    htmlFor={name}
                    className="text-sm font-medium"
                >
                    {label}
                </label>

                {labelAction}
            </div>

            <div className="relative">
                <input
                    id={name}
                    name={name}
                    type={showPassword ? "text" : "password"}
                    autoComplete={autoComplete}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    placeholder="••••••••"
                    aria-invalid={errors.length > 0}
                    aria-describedby={
                        errors.length ? `${name}-error` : undefined
                    }
                    className={`w-full h-12 bg-hover rounded-lg
                        pl-4 pr-12 text-[15px] outline-none
                        placeholder:text-muted focus:ring-2
                        disabled:opacity-60
                        ${
                            errors.length
                                ? "ring-1 ring-red-500 focus:ring-red-500"
                                : "focus:ring-brand"
                        }`}
                />

                <button
                    type="button"
                    aria-label={
                        showPassword ? "Hide password" : "Show password"
                    }
                    aria-controls={name}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2
                        -translate-y-1/2 text-muted hover:text-white"
                >
                    <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                    >
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />

                        <circle cx="12" cy="12" r="3" />

                        {showPassword && (
                            <path d="M3 3l18 18" />
                        )}
                    </svg>
                </button>
            </div>

            <FieldErrors
                id={`${name}-error`}
                errors={errors}
            />
        </div>
    );
}
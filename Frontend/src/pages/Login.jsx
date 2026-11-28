import { useState } from "react";
import { Link } from "react-router";

export default function Login() {
	const [data, setData] = useState({
		email: "",
		password: "",
	});

    const [showPassword, setShowPassword] = useState(false);

	const handleInputChange = (e) => {
		const { name, value } = e.target;
		setData((prevState) => ({
			...prevState,
			[name]: value,
		}));
	};

	const handleLogin = (e) => {
		e.preventDefault();
		console.log("Logging in with email:", data.email);
	};

	return (
		<div class="w-full max-w-[400px]">
			{/*  Logo */}
			<Link to="/" class="flex justify-center items-center gap-3 mb-6">
				<span class="w-9 h-9 rounded-full bg-brand grid place-items-center">
					<svg
						class="w-5 h-5"
						fill="currentColor"
						viewBox="0 0 24 24"
					>
						<path d="M12 2C6.5 2 2 6.1 2 11.3c0 2.9 1.4 5.4 3.6 7.1V22l3.3-1.8c1 .3 2 .4 3.1.4 5.5 0 10-4.1 10-9.3S17.500 2 12 2z" />
					</svg>
				</span>
				<span class="text-2xl font-extrabold">Talk</span>
			</Link>

			{/*  Login card */}
			<form
				id="login-form"
				novalidate
				class="bg-panel rounded-2xl border border-white/10 shadow-2xl p-6 space-y-4"
                onSubmit={handleLogin}
			>
				<div>
					<h1 class="text-xl font-bold">Log in</h1>
					<p class="text-sm text-muted mt-1">
						Welcome back! Enter your details to continue.
					</p>
				</div>

				<p
					id="login-error"
					class="hidden text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-lg px-3 py-2"
					role="alert"
				></p>

				<div>
					<label
						for="email"
						class="block text-sm font-medium mb-1.5"
					>
						Email
					</label>
					<input
						id="email"
						name="email"
						type="email"
                        value={data.email} 
                        onChange={handleInputChange}
						autocomplete="email"
						placeholder="abc@gmail.com"
						class="w-full h-12 bg-hover rounded-lg px-4 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-brand"
					/>
				</div>

				<div>
					<div class="flex justify-between items-center mb-1.5">
						<label for="password" class="text-sm font-medium">
							Password
						</label>
						<a href="#" class="text-sm text-brand hover:underline">
							Forgot password?
						</a>
					</div>
					<div class="relative">
						<input
							id="password"
							name="password"
							type={showPassword? "text": "password"}
							autocomplete="current-password"
                            value={data.password} 
                            onChange={handleInputChange}
							placeholder="••••••••"
							class="w-full h-12 bg-hover rounded-lg pl-4 pr-12 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-brand"
						/>
						<button
							type="button"
							id="toggle-pass"
							aria-label="Show password"
                            onClick={()=> setShowPassword(!showPassword)}
							class="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
						>
							<svg
								class="w-5 h-5"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								viewBox="0 0 24 24"
							>
								<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z" />
								<circle cx="12" cy="12" r="3" />
							</svg>
						</button>
					</div>
				</div>

				<label class="flex items-center gap-2 text-sm text-muted cursor-pointer select-none">
					<input
						id="remember"
						type="checkbox"
						class="w-4 h-4 accent-brand"
					/>{" "}
					Remember me
				</label>

				<button
					type="submit"
					class="w-full h-12 rounded-lg bg-brand font-semibold hover:brightness-110"
				>
					Log in
				</button>

				<div class="flex items-center gap-3 text-xs text-muted">
					<span class="flex-1 h-px bg-white/10"></span>OR
					<span class="flex-1 h-px bg-white/10"></span>
				</div>

				<button
					class="w-full h-12 rounded-lg bg-hover font-semibold hover:brightness-125"
				>
					<Link to="/register">Create new account</Link>
				</button>
			</form>

			<p class="text-center text-sm text-muted mt-5">
				<Link to="/" class="hover:text-white">
					← Back to home
				</Link>
			</p>
		</div>
	);
}

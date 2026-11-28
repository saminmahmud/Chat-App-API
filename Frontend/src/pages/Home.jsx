import { Link } from "react-router";

export default function Home() {
	return (
		<div className="">
			<header class="max-w-6xl mx-auto flex items-center justify-between px-5 h-20">
				<Link
					href="/"
					class="flex items-center gap-2.5 font-extrabold text-xl"
				>
					<span class="w-9 h-9 rounded-full bg-brand grid place-items-center">
						<svg
							class="w-5 h-5"
							fill="currentColor"
							viewBox="0 0 24 24"
						>
							<path d="M12 2C6.5 2 2 6.1 2 11.3c0 2.9 1.4 5.4 3.6 7.1V22l3.3-1.8c1 .3 2 .4 3.1.4 5.5 0 10-4.1 10-9.3S17.500 2 12 2z" />
						</svg>
					</span>
					Talk
				</Link>
				<nav class="flex items-center gap-3">
					<Link
						to="/login"
						class="px-4 h-10 grid place-items-center rounded-full text-[15px] font-semibold hover:bg-white/10"
					>
						Log in
					</Link>
					<Link
						to="/register"
						class="px-5 h-10 grid place-items-center rounded-full bg-brand text-[15px] font-semibold hover:brightness-110"
					>
						Get started
					</Link>
				</nav>
			</header>

			{/*  Hero */}
			<main class="max-w-6xl mx-auto px-5 pt-10 pb-20 grid lg:grid-cols-2 gap-14 items-center">
				<section>
					<p class="inline-block text-[13px] font-semibold text-brand bg-brand/15 rounded-full px-3 py-1 mb-5">
						Fast · Simple · Free
					</p>
					<h1 class="text-5xl sm:text-6xl font-extrabold leading-[1.05] tracking-tight">
						Stay close to the people{" "}
						<span class="text-brand">who matter.</span>
					</h1>
					<p class="mt-6 text-lg text-muted max-w-lg">
						Chat with friends and family, create groups, share
						photos and jump on a call — all in one place.
					</p>
					<div class="mt-8 flex flex-wrap gap-3">
						<Link
							to="/login"
							class="h-12 px-7 grid place-items-center rounded-full bg-brand font-semibold hover:brightness-110"
						>
							Log in to chat
						</Link>
						<a
							href="#features"
							class="h-12 px-7 grid place-items-center rounded-full bg-hover font-semibold hover:brightness-125"
						>
							See features
						</a>
					</div>
				</section>

				{/*  Chat preview card */}
				<section class="bg-panel rounded-2xl border border-white/10 shadow-2xl p-5 max-w-md w-full justify-self-center">
					<div class="flex items-center gap-3 pb-4 border-b border-white/10">
						<div class="relative">
							<div class="w-11 h-11 rounded-full bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900"></div>
							<span class="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-online border-2 border-panel"></span>
						</div>
						<div>
							<p class="font-semibold leading-5">Samin Mahmud</p>
							<p class="text-xs text-muted">Active now</p>
						</div>
					</div>
					<div class="py-5 space-y-2.5 text-[15px]">
						<div class="bg-hover rounded-[20px] px-4 py-2.5 w-fit max-w-[80%]">
							আসসালামু আলাইকুম! কেমন আছেন?
						</div>
						<div class="bg-brand rounded-[20px] px-4 py-2.5 w-fit max-w-[80%] ml-auto">
							ওয়ালাইকুম আসসালাম। আমি ভালো আছি, আপনি?
						</div>
						<div class="bg-hover rounded-[20px] px-4 py-2.5 w-fit max-w-[80%]">
							Alhamdulillah, dekha hobe kal 👍
						</div>
					</div>
					<div class="h-11 rounded-full bg-hover px-4 flex items-center text-muted text-[15px]">
						Aa
					</div>
				</section>
			</main>

			{/*  Features */}
			<section id="features" class="max-w-6xl mx-auto px-5 pb-20">
				<h2 class="text-3xl font-bold text-center mb-10">
					Everything you need to chat
				</h2>
				<div class="grid sm:grid-cols-3 gap-5">
					<div class="bg-panel rounded-2xl p-6 border border-white/10">
						<div class="w-11 h-11 rounded-full bg-brand/15 text-brand grid place-items-center mb-4">
							<svg
								class="w-6 h-6"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								viewBox="0 0 24 24"
							>
								<path d="M21 12a8 8 0 01-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1121 12z" />
							</svg>
						</div>
						<h3 class="font-semibold text-lg mb-1">
							Instant messaging
						</h3>
						<p class="text-muted text-[15px]">
							Send messages in Bangla or English with a clean,
							fast interface.
						</p>
					</div>
					<div class="bg-panel rounded-2xl p-6 border border-white/10">
						<div class="w-11 h-11 rounded-full bg-brand/15 text-brand grid place-items-center mb-4">
							<svg
								class="w-6 h-6"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								viewBox="0 0 24 24"
							>
								<circle cx="9" cy="8" r="3.5" />
								<path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6" />
								<path d="M16 4.7a3.5 3.5 0 010 6.6M18 14.4c2 .7 3.5 2.6 3.5 5.6" />
							</svg>
						</div>
						<h3 class="font-semibold text-lg mb-1">Group chats</h3>
						<p class="text-muted text-[15px]">
							Create groups with friends and keep everyone in the
							same conversation.
						</p>
					</div>
					<div class="bg-panel rounded-2xl p-6 border border-white/10">
						<div class="w-11 h-11 rounded-full bg-brand/15 text-brand grid place-items-center mb-4">
							<svg
								class="w-6 h-6"
								fill="none"
								stroke="currentColor"
								stroke-width="1.8"
								viewBox="0 0 24 24"
							>
								<rect
									x="2"
									y="6"
									width="14"
									height="12"
									rx="2.5"
								/>
								<path d="M16 10.5l5.5-3v9l-5.5-3" />
							</svg>
						</div>
						<h3 class="font-semibold text-lg mb-1">
							Calls &amp; stories
						</h3>
						<p class="text-muted text-[15px]">
							Voice and video calls, plus stories to share your
							day.
						</p>
					</div>
				</div>
			</section>

			<footer class="border-t border-white/10 py-6 text-center text-sm text-muted">
				© {new Date().getFullYear()} Talk. All rights reserved.
			</footer>
		</div>
	);
}

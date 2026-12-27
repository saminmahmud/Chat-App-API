

export default function SearchBar({ searchTerm, onSearchChange }) {
	return (
		<div className="px-3 pt-3">
			<label className="flex items-center gap-3 bg-hover rounded-full px-4 h-10 text-muted">
				<svg
					className="w-4 h-4"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					viewBox="0 0 24 24"
				>
					<circle cx="11" cy="11" r="7" />
					<path d="M20 20l-3.5-3.5" />
				</svg>
				<input
					type="text"
					placeholder="Search Messenger"
					value={searchTerm}
					onChange={onSearchChange}
					className="bg-transparent outline-none w-full text-[15px] placeholder:text-muted text-white"
				/>
			</label>
		</div>
	);
}

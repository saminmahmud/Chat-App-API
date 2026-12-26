
export default function ConversationImage({ name, type }) {
  return (
    <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-zinc-500 to-zinc-900 flex items-center justify-center text-xl font-semibold">
        {type === "private" ? name?.charAt(0).toUpperCase(): (
            <svg xmlns="http://w3.org" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="9" cy="7" r="3"/>
                <path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                <path d="M21 21v-2a4 4 0 0 0-3-3.85"/>
            </svg>
        ) }
    </div>
  )
}

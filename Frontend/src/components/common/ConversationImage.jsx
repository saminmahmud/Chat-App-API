
export default function ConversationImage({ type }) {
  return (
    <div className="w-[60px] h-[60px] rounded-full bg-gradient-to-br from-zinc-500 to-zinc-900 flex items-center justify-center text-xl font-semibold">
        {type === "private" ? (
          <img src="user.svg" alt="User Icon" />
        ): (
            <img src="group.svg" alt="Group Icon" />
        ) }
    </div>
  )
}

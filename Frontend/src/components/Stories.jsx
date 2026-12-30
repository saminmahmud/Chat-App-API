import { useGetMeQuery } from "../redux/features/authFeatures";
import { useMyFriendsQuery } from "../redux/features/friendRequestFeatures";


export default function Stories() {
	const { data: user } = useGetMeQuery();
	const { currentData: myFriends = [], isFetching: myFriendLoading, isError: myFriendError, refetch } = useMyFriendsQuery();

	return (
		<div className="flex gap-3 px-3 pt-4 pb-3 overflow-x-auto">
			{/*  Your story */}
			<div className="flex flex-col items-center w-[72px] shrink-0">
				<div className="relative w-[60px] h-[60px]">
					<img
                        src={user?.profile_picture || "/user.svg"}
                        alt="Your story"
                        className="w-full h-full rounded-full object-cover"
                    />
					<span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-brand border-2 border-panel grid place-items-center text-[13px] font-bold leading-none">
						+
					</span>
				</div>
				<span className="text-xs text-muted mt-1.5">Your story</span>
			</div>
			
			{/*  Friend story */}
			{myFriends && myFriends.map((friend) => (
				<div className="flex flex-col items-center w-[72px] shrink-0">
					<div className="relative w-[68px] h-[68px] rounded-full ring-2 ring-brand p-[2px]">
						<img
							src={friend.profile_picture || "/user.svg"}
							alt="Sender profile"
							className="w-full h-full rounded-full object-cover"
						/>
						<span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-online border-2 border-panel"></span>
					</div>
					<span className="text-xs text-muted mt-1">{friend.first_name} {friend.last_name}</span>
				</div>
				)
			)}
			{/* <div className="flex flex-col items-center w-[72px] shrink-0">
				<div className="relative w-[68px] h-[68px] rounded-full ring-2 ring-brand p-[3px]">
					<div className="w-full h-full rounded-full bg-gradient-to-br from-zinc-300 via-zinc-600 to-zinc-900"></div>
					<span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-online border-2 border-panel"></span>
				</div>
				<span className="text-xs text-muted mt-1">Samin</span>
			</div>
			<div className="flex flex-col items-center w-[72px] shrink-0">
				<div className="relative w-[68px] h-[68px] rounded-full ring-2 ring-brand p-[3px]">
					<div className="w-full h-full rounded-full bg-[radial-gradient(circle_at_50%_80%,#f5c26b,#6b3f1d_45%,#1a1108)]"></div>
					<span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-online border-2 border-panel"></span>
				</div>
				<span className="text-xs text-muted mt-1">Anika</span>
			</div> */}
		</div>
	);
}

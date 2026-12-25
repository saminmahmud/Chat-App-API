import toast from "react-hot-toast";
import { useAcceptFriendRequestMutation, useCancelFriendRequestMutation } from "../redux/features/friendRequestFeatures";


export default function FriendRequests({ friendRequests }) {
    const [cancelFriendRequest, {isLoading: cancelFriendRequestLoading}] = useCancelFriendRequestMutation();
    const [acceptFriendRequest, {isLoading: acceptFriendRequestLoading}] = useAcceptFriendRequestMutation();

    const handleCancelFriendRequest = async (friendRequestId) => {
        try {
            await cancelFriendRequest(friendRequestId).unwrap();
            toast.success("Friend request cancelled successfully!");
        } catch (error) {
            // console.error(error?.data?.detail)
            // console.error(error?.data?.message)
            toast.error("Failed to cancel friend request.");
        }
    }

    const handleAcceptFriendRequest = async (friendRequestId) => {
        try {
            await acceptFriendRequest(friendRequestId).unwrap();
            toast.success("Friend request accepted successfully!");
        } catch (error) {
            // console.error(error?.data?.detail)
            // console.error(error?.data?.message)
            toast.error("Failed to accept friend request.");
        }
    }

  return (
    <>
        {friendRequests?.length > 0 ? (
            friendRequests.map((person) => (
                <div key={person.id} className="w-full flex items-center gap-3 p-2 rounded-lg bg-white/5 text-left">
                    <p className="flex-1 text-[15px] font-bold">{person.sender.username}</p>
                    <div className="flex gap-2">
                        <button className="py-1 px-4 rounded-lg bg-brand text-[15px] disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110"
                        onClick={() => handleAcceptFriendRequest(person.id)}
                        disabled={acceptFriendRequestLoading}
                        >
                            Accept
                        </button>
                        <button 
                        className="py-1 px-4 rounded-lg bg-brand text-[15px] disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110"
                        onClick={() => handleCancelFriendRequest(person.id)}
                        disabled={cancelFriendRequestLoading}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            ))
        ) : (
            <p className="text-[15px] text-muted text-center mt-4">
                No people found
            </p>
        )}
    </>
  )
}

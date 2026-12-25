import toast from "react-hot-toast";
import { usePostFriendRequestMutation } from "../redux/features/friendRequestFeatures";


export default function PeopleYouMayKnow({ youMayKnow }) {
    const [postFriendRequest, {isLoading: isPostingFriendRequest}] = usePostFriendRequestMutation();

    const handleAddFriend = async (personId) => {
        try {
            await postFriendRequest({ receiver: personId }).unwrap();
            toast.success("Friend request sent successfully!");
        } catch (error) {
            // console.error(error?.data?.detail)
            // console.error(error?.data?.message)
            toast.error("Failed to send friend request.");
        }
    }

  return (
    <>
        {youMayKnow?.length > 0 ? (
            youMayKnow.map((person) => (
                <div key={person.id} className="w-full flex items-center gap-3 p-2 rounded-lg bg-white/5 text-left">
                    <p className="flex-1 text-[15px] font-bold">{person.username}</p>
                    <button 
                        className="py-1 px-4 rounded-lg bg-brand text-[15px] disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110"
                        onClick={() => handleAddFriend(person.id)}
                        disabled={isPostingFriendRequest}
                    >
                        Add Friend
                    </button>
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

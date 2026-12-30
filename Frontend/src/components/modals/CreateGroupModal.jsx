import { useState, useEffect } from "react";
import { Camera, X, Search, Check } from "lucide-react";
import { usePostConversationMutation } from "../../redux/features/conversationFeatures";
import { useMyFriendsQuery } from "../../redux/features/friendRequestFeatures";
import Loading from "../common/Loading";
import toast from "react-hot-toast";

export default function CreateGroupModal({ isOpen, onClose, onCreate }) {
    const [groupName, setGroupName] = useState("");
    const [groupImage, setGroupImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [selected, setSelected] = useState([]);

    const [createGroup, { isLoading: createGroupLoading }] =
        usePostConversationMutation();

    const {
        currentData: myFriends = [],
        isFetching: myFriendLoading,
        isError: myFriendError,
        refetch,
    } = useMyFriendsQuery(searchTerm, {
        skip: !isOpen,
    });

    // Group image preview
    useEffect(() => {
        if (!groupImage) {
            setImagePreview(null);
            return;
        }

        const imageUrl = URL.createObjectURL(groupImage);

        setImagePreview(imageUrl);

        return () => URL.revokeObjectURL(imageUrl);
    }, [groupImage]);

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size must be less than 5 MB.");
            event.target.value = "";
            return;
        }

        setGroupImage(file);
        event.target.value = "";
    };

    const removeImage = () => {
        setGroupImage(null);
    };

    const getFullName = (friend) => {
        return (
            `${friend.first_name} ${friend.last_name}`.trim() ||
            friend.username
        );
    };

    const toggleMember = (friend) => {
        setSelected((prev) =>
            prev.some((item) => item.id === friend.id)
                ? prev.filter((item) => item.id !== friend.id)
                : [...prev, friend]
        );
    };

    const removeMember = (id) => {
        setSelected((prev) =>
            prev.filter((item) => item.id !== id)
        );
    };

    const handleClose = () => {
        setGroupName("");
        setGroupImage(null);
        setSearchTerm("");
        setSelected([]);
        onClose();
    };

    const handleCreate = async () => {
        if (
            !groupName.trim() ||
            selected.length < 2 ||
            createGroupLoading
        ) {
            return;
        }

        const formData = new FormData();

        formData.append("type", "group");
        formData.append("name", groupName.trim());

        selected.forEach((friend) => {
            formData.append("participants", friend.id);
        });

        if (groupImage) {
            formData.append("image", groupImage);
        }

        let conversation;

        try {
            conversation = await createGroup(formData).unwrap();
        } catch (error) {
            toast.error(
                error?.data?.detail ||
                error?.data?.non_field_errors?.[0] ||
                error?.data?.name?.[0] ||
                error?.data?.image?.[0] ||
                error?.data?.participants?.[0] ||
                "Failed to create group."
            );

            return;
        }

        toast.success("Group created successfully!");

        handleClose();

        onCreate?.(conversation);
    };

    if (!isOpen) return null;

    return (
        <div
            id="group-modal"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="group-modal-title"
            onClick={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !createGroupLoading
                ) {
                    handleClose();
                }
            }}
            onKeyDown={(event) => {
                if (
                    event.key === "Escape" &&
                    !createGroupLoading
                ) {
                    handleClose();
                }
            }}
        >
            <div className="w-full max-w-[460px] max-h-[90vh] flex flex-col bg-panel rounded-xl shadow-2xl border border-white/10">

                {/* Modal header */}
                <div className="relative flex items-center justify-center h-16 border-b border-white/10 shrink-0">
                    <h2
                        id="group-modal-title"
                        className="text-xl font-bold"
                    >
                        Create group
                    </h2>

                    <button
                        id="group-close"
                        type="button"
                        onClick={handleClose}
                        disabled={createGroupLoading}
                        className="absolute right-3 w-9 h-9 rounded-full bg-hover grid place-items-center hover:brightness-125 disabled:opacity-50"
                        aria-label="Close"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Group name and photo */}
                <div className="px-4 pt-4 shrink-0">
                    <div className="flex items-center gap-3">

                        {/* Group photo */}
                        <div className="relative shrink-0">
                            <label
                                htmlFor="group-image"
                                className={`w-12 h-12 rounded-full bg-hover grid place-items-center text-muted overflow-hidden ${
                                    createGroupLoading
                                        ? "cursor-not-allowed"
                                        : "cursor-pointer hover:brightness-125"
                                }`}
                                title="Group photo (optional)"
                            >
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Group preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Camera className="w-6 h-6" />
                                )}
                            </label>

                            <input
                                id="group-image"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                disabled={createGroupLoading}
                                onChange={handleImageChange}
                            />

                            {groupImage && (
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    disabled={createGroupLoading}
                                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white grid place-items-center hover:bg-red-600"
                                    aria-label="Remove group photo"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            )}
                        </div>

                        {/* Group name input */}
                        <input
                            id="group-name"
                            type="text"
                            maxLength={40}
                            placeholder="Group name"
                            autoComplete="off"
                            value={groupName}
                            disabled={createGroupLoading}
                            onChange={(event) =>
                                setGroupName(event.target.value)
                            }
                            className="flex-1 min-w-0 h-11 bg-hover rounded-lg px-3 text-[15px] outline-none placeholder:text-muted focus:ring-2 focus:ring-brand"
                        />
                    </div>
                </div>

                {/* Search members */}
                <div className="px-4 pt-3 shrink-0">
                    <label className="flex items-center gap-3 bg-hover rounded-full px-4 h-10 text-muted">
                        <Search className="w-4 h-4 shrink-0" />

                        <input
                            id="member-search"
                            type="text"
                            placeholder="Search people"
                            autoComplete="off"
                            value={searchTerm}
                            disabled={createGroupLoading}
                            onChange={(event) =>
                                setSearchTerm(event.target.value)
                            }
                            className="bg-transparent outline-none w-full text-[15px] placeholder:text-muted text-white"
                        />

                        {searchTerm && (
                            <button
                                type="button"
                                disabled={createGroupLoading}
                                onClick={() => setSearchTerm("")}
                                aria-label="Clear search"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </label>
                </div>

                {/* Selected chips */}
                <div
                    id="member-chips"
                    className="px-4 pt-3 flex flex-wrap gap-2 shrink-0 empty:hidden max-h-28 overflow-y-auto scroll-thin"
                >
                    {selected.map((friend) => (
                        <button
                            key={friend.id}
                            type="button"
                            disabled={createGroupLoading}
                            onClick={() => removeMember(friend.id)}
                            className="flex items-center gap-2 rounded-full bg-hover px-3 py-1 text-sm hover:brightness-125"
                            aria-label={`Remove ${getFullName(friend)}`}
                        >
                            <span>{getFullName(friend)}</span>

                            <X className="w-3 h-3" />
                        </button>
                    ))}
                </div>

                {/* Friends list */}
                <div className="px-2 pt-2 pb-1 flex-1 overflow-y-auto scroll-thin min-h-[160px]">
                    <p className="px-2 pb-1 text-[13px] font-semibold text-muted">
                        {searchTerm.trim()
                            ? "Search results"
                            : "Suggested"}
                    </p>

                    <div id="member-list">

                        {/* Loading */}
                        {myFriendLoading ? (
                            <Loading />

                        /* Fetch error */
                        ) : myFriendError ? (
                            <div className="flex flex-col items-center justify-center gap-3 py-6">
                                <p className="text-sm text-red-400">
                                    Failed to load friends.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => refetch()}
                                    className="px-4 py-2 rounded-lg bg-hover text-sm font-semibold hover:brightness-125"
                                >
                                    Try again
                                </button>
                            </div>

                        /* Empty state */
                        ) : myFriends.length === 0 ? (
                            <p
                                id="member-empty"
                                className="px-2 py-6 text-center text-[15px] text-muted"
                            >
                                {searchTerm.trim()
                                    ? "No one matches your search."
                                    : "You don't have any friends yet."}
                            </p>

                        /* Friends */
                        ) : (
                            myFriends.map((friend) => {
                                const isSelected = selected.some(
                                    (item) => item.id === friend.id
                                );

                                return (
                                    <button
                                        key={friend.id}
                                        type="button"
                                        disabled={createGroupLoading}
                                        onClick={() => toggleMember(friend)}
                                        aria-pressed={isSelected}
                                        className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 text-left"
                                    >
                                        {/* Profile picture */}
                                        <div className="relative shrink-0">
											<img
												src={friend.profile_picture || "/user.svg"}
												alt="Sender profile"
												className="w-12 h-12 rounded-full object-cover"
											/>
										</div>

                                        {/* Friend name */}
                                        <span className="flex-1 text-[15px]">
                                            {getFullName(friend)}
                                        </span>

                                        {/* Selection indicator */}
                                        <span
                                            className={`w-5 h-5 rounded-full border grid place-items-center ${
                                                isSelected
                                                    ? "border-brand bg-brand text-white"
                                                    : "border-white/30"
                                            }`}
                                            aria-hidden="true"
                                        >
                                            {isSelected && (
                                                <Check className="w-3 h-3" />
                                            )}
                                        </span>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-white/10 shrink-0">
                    <p
                        id="member-hint"
                        className="text-[13px] text-muted"
                        aria-live="polite"
                    >
                        {selected.length < 2
                            ? "Add at least 2 people"
                            : `${selected.length} people selected`}
                    </p>

                    <div className="flex gap-2">
                        <button
                            id="group-cancel"
                            type="button"
                            onClick={handleClose}
                            disabled={createGroupLoading}
                            className="h-10 px-4 rounded-lg bg-hover text-[15px] font-semibold hover:brightness-125 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            id="group-create"
                            type="button"
                            onClick={handleCreate}
                            disabled={
                                !groupName.trim() ||
                                selected.length < 2 ||
                                createGroupLoading
                            }
                            className="h-10 px-5 rounded-lg bg-brand text-[15px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed enabled:hover:brightness-110 flex items-center justify-center gap-2"
                        >
                            {createGroupLoading ? (
                                <>
                                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                                    Creating...
                                </>
                            ) : (
                                "Create group"
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
def user_group_name(user_id):
    return f"user_{user_id}"


def conversation_group_name(conversation_id):
    return f"conversation_{conversation_id}"


# ✅ WebSocket Connection
# ✅ User Group
# ✅ Conversation Group
# ✅ RealtimeConsumer
# ✅ RealtimeService
# ✅ RealtimeEvent
# ✅ ConversationRealtimeSerializer
# ---------------------------------
# ⬜ conversation_created
# ⬜ conversation_updated
# ⬜ conversation_removed
# ⬜ friend_request_created
# ⬜ friend_request_cancelled
# ⬜ friend_request_accepted
# ⬜ user_online
# ⬜ user_offline
# ---------------------------------
# ⬜ message_created
# ⬜ message_updated
# ⬜ message_deleted
# ⬜ typing_started
# ⬜ typing_stopped
# ⬜ message_seen
# ⬜ reaction_added
# ⬜ participant_joined
# ⬜ participant_left
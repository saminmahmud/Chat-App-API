class Event:
    JOIN_CONVERSATION = "join_conversation"
    LEAVE_CONVERSATION = "leave_conversation"
    CONVERSATION_UPDATED = "conversation_updated"
    CONVERSATION_CREATED = "conversation_created"
    CONVERSATION_PARTICIPANT_ADDED = "conversation_participant_added"
    CONVERSATION_PARTICIPANT_REMOVED = "conversation_participant_removed"
    CONVERSATION_PARTICIPANT_LEFT = "conversation_participant_left"

    FRIEND_REQUEST_CREATED = "friend_request_created"
    FRIEND_REQUEST_ACCEPTED = "friend_request_accepted"
    FRIEND_REQUEST_CANCELLED = "friend_request_cancelled"

    # message events
    MESSAGE_CREATED = "message_created"
    MESSAGE_UPDATED = "message_updated"
    MESSAGE_DELETED = "message_deleted"
    
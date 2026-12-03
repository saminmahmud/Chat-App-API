from enum import StrEnum


class Event(StrEnum):
    # Friend Request Events
    FRIEND_REQUEST_CREATED = "friend_request.created"
    FRIEND_REQUEST_ACCEPTED = "friend_request.accepted"
    FRIEND_REQUEST_CANCELLED = "friend_request.cancelled"
    
    # Conversation Events
    CONVERSATION_CREATED = "conversation.created"
    CONVERSATION_UPDATED = "conversation_updated"
    CONVERSATION_PARTICIPANT_ADDED = "conversation_participant_added"
    CONVERSATION_PARTICIPANT_REMOVED = "conversation_participant_removed"
    CONVERSATION_PARTICIPANT_LEFT = "conversation_participant_left"
    JOIN_CONVERSATION = "join_conversation"
    LEAVE_CONVERSATION = "leave_conversation"
    
    # message events
    MESSAGE_CREATED = "message_created"
    MESSAGE_UPDATED = "message_updated"
    MESSAGE_DELETED = "message_deleted"
    
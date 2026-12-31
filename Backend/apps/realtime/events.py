from enum import StrEnum

class Event(StrEnum):
    # Friend Request Events
    FRIEND_REQUEST_CREATED = "friend_request.created"
    FRIEND_REQUEST_ACCEPTED = "friend_request.accepted"
    FRIEND_REQUEST_CANCELLED = "friend_request.cancelled"
    
    # Conversation Events
    CONVERSATION_CREATED = "conversation.created"
    
    # Notification Events
    NOTIFICATION_CREATED = "notification.created"
    NOTIFICATION_UPDATED = "notification.updated"
    NOTIFICATION_DELETED = "notification.deleted"
    NOTIFICATION_ALL_READ = "notification.all_read"
    
    # Message Events
    MESSAGE_CREATED = "message_created"
    MESSAGE_UPDATED = "message_updated"
    MESSAGE_DELETED = "message_deleted"
    MESSAGE_REACTION_UPDATED = "message_reaction_updated"
    
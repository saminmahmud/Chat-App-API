from enum import StrEnum

class Event(StrEnum):
    # Connection Events
    CONNECTION_ESTABLISHED = "connection.established"
    ERROR = "error"
    
    # Friend Request Events
    FRIEND_REQUEST_CREATED = "friend_request.created"
    FRIEND_REQUEST_ACCEPTED = "friend_request.accepted"
    FRIEND_REQUEST_CANCELLED = "friend_request.cancelled"
    
    # Conversation Events
    CONVERSATION_CREATED = "conversation.created"
    CONVERSATION_UPDATED = "conversation.updated"
    
    # Notification Events
    NOTIFICATION_CREATED = "notification.created"
    NOTIFICATION_UPDATED = "notification.updated"
    NOTIFICATION_DELETED = "notification.deleted"
    NOTIFICATION_ALL_READ = "notification.all_read"
    
    # Message Events
    MESSAGE_CREATED = "message.created"
    MESSAGE_UPDATED = "message.updated"
    MESSAGE_DELETED = "message.deleted"
    MESSAGE_REACTION_UPDATED = "message.reaction_updated"

    # Read Status Events
    CONVERSATION_READ = "conversation.read"
    
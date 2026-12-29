def get_notification_description(notification_type, sender=None, views=0):
    name = f"{sender.first_name} {sender.last_name}" if sender else "Someone"
    
    descriptions = {
        "friend_request": f"{name} sent you a friend request.",
        "friend_request_accepted": f"{name} accepted your friend request.",
        
        "story_upload": f"{name} shared a new story.",
        "story_react": f"{name} reacted to your story.",
        "story_expired": f"Your last story got {views} views before it expired. You can create a new story.",
    }

    return descriptions.get(notification_type, "")
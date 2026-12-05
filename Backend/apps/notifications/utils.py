def get_notification_description(notification_type, sender=None, views=0):
    username = sender.username if sender else "Someone"
    
    descriptions = {
        "friend_request": f"{username} sent you a friend request.",
        "friend_request_accepted": f"{username} accepted your friend request.",
        
        "story_upload": f"{username} shared a new story.",
        "story_react": f"{username} reacted to your story.",
        "story_expired": f"Your last story got {views} views before it expired. You can create a new story.",
    }

    return descriptions.get(notification_type, "")
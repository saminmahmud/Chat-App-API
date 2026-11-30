def get_notification_description(notification_type, sender, views=0):
    descriptions = {
        "friend_request": f"{sender.username} sent you a friend request.",
        "story_upload": f"{sender.username} shared a new story.",
        "story_react": f"{sender.username} reacted to your story.",
        "story_expired": f"Your last story got {views} views before it expired. You can create a new story.",
    }

    return descriptions.get(notification_type, "")
class Group:

    @staticmethod
    def friends(user_id):
        return f"friends.user.{user_id}"

    @staticmethod
    def notifications(user_id):
        return f"notifications.user.{user_id}"

    @staticmethod
    def conversation(conversation_id):
        return f"conversation.{conversation_id}"
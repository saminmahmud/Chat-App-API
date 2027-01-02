class Group:

    @staticmethod
    def notifications(user_id):
        return f"notifications.user.{user_id}"

    @staticmethod
    def conversation(conversation_id):
        return f"conversation.{conversation_id}"
    
    @staticmethod
    def conversation_list(user_id):
        return f"conversations.user.{user_id}"
from rest_framework import serializers
from apps.messaging.models import Message, MessageAttachment, MessageReaction
from apps.accounts.serializers import UserMiniSerializer
from apps.realtime.events import Event


class MessageAttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageAttachment
        fields = ("id", "file", "thumbnail", "created_at")
        
        
class MessageReactionSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)

    class Meta:
        model = MessageReaction
        fields = ("id", "emoji", "user", "updated_at")
        

class MessageReactionCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessageReaction
        fields = ("id", "message", "emoji")
        

class MessageReplySerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)

    class Meta:
        model = Message
        fields = (
            "id",
            "sender",
            "content",
            "type",
        )
        

class MessageMiniSerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)

    class Meta:
        model = Message
        fields = ("id", "sender", "type", "content", "created_at")


class MessageSerializer(serializers.ModelSerializer):
    attachments = MessageAttachmentSerializer(many=True, read_only=True)
    reactions = MessageReactionSerializer(many=True, read_only=True)
    sender = UserMiniSerializer(read_only=True)
    reply_to = MessageReplySerializer(read_only=True)

    class Meta:
        model = Message
        fields = ("id", "conversation", "sender", "type", "content", "reply_to", "attachments", "reactions", "is_edited", "is_deleted", "created_at", "updated_at")
        

class MessageCreateSerializer(serializers.ModelSerializer):
    files = serializers.ListField(
        child=serializers.FileField(),
        write_only=True,
        required=False,
    )
    
    class Meta:
        model = Message
        fields = ("id", "conversation", "type", "content", "reply_to", "files")
        
    def create(self, validated_data):
        files = validated_data.pop("files", [])
        message = Message.objects.create(**validated_data)
        
        if files:
            for file in files:
                MessageAttachment.objects.create(
                    message=message,
                    file=file,
                )

        message.conversation.last_message = message
        message.conversation.save(update_fields=["last_message", "updated_at"])
        
        from apps.realtime.services import RealtimeService
        RealtimeService.broadcast_conversation(message.conversation, Event.MESSAGE_CREATED)

        return message
    

class MessageUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ("content",)
        
        
        
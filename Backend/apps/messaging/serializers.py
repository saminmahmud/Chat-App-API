from django.db import transaction
from rest_framework import serializers
from apps.accounts.utils import get_image_url
from apps.conversations.models import Conversation
from apps.messaging.models import Message, MessageAttachment, MessageReaction
from apps.accounts.serializers import UserMiniSerializer


class MessageAttachmentSerializer(serializers.ModelSerializer):
    file = serializers.SerializerMethodField()
    thumbnail = serializers.SerializerMethodField()
    
    class Meta:
        model = MessageAttachment
        fields = ("id", "file", "thumbnail", "created_at")
    
    def get_file(self, obj):
        return get_image_url(
            obj.file,
            self.context.get("request"),
        )

    def get_thumbnail(self, obj):
        return get_image_url(
            obj.thumbnail,
            self.context.get("request"),
        )
        
class MessageReactionSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)

    class Meta:
        model = MessageReaction
        fields = ("id", "emoji", "user", "updated_at")
        

class MessageReactionCreateSerializer(serializers.Serializer):
    message = serializers.PrimaryKeyRelatedField(
        queryset=Message.objects.all(),
    )

    emoji = serializers.ChoiceField(
        choices=MessageReaction.Emoji.choices,
    )

    def validate_message(self, message):
        user = self.context["request"].user

        is_participant = message.conversation.participants.filter(
            user=user,
            left_at__isnull=True,
        ).exists()

        if not is_participant:
            raise serializers.ValidationError(
                "You are not a participant of this conversation."
            )

        if message.is_deleted:
            raise serializers.ValidationError(
                "You cannot react to a deleted message."
            )

        return message
        

class MessageReplySerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)
    content = serializers.SerializerMethodField()
    attachments = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = (
            "id",
            "sender",
            "type",
            "content",
            "attachments",
            "is_deleted"
        )
        
    def get_content(self, obj):
        if obj.is_deleted:
            return None

        return obj.content

    def get_attachments(self, obj):
        if obj.is_deleted:
            return []

        return MessageAttachmentSerializer(
            obj.attachments.all()[:1],
            many=True,
            context=self.context,
        ).data
        

class MessageMiniSerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)
    content = serializers.SerializerMethodField()

    class Meta:
        model = Message
        fields = ("id", "sender", "type", "content", "is_deleted", "created_at")

    def get_content(self, obj):
        if obj.is_deleted:
            return None

        return obj.content
    

class MessageSerializer(serializers.ModelSerializer):
    attachments = MessageAttachmentSerializer(many=True, read_only=True)
    reactions = MessageReactionSerializer(many=True, read_only=True)
    sender = UserMiniSerializer(read_only=True)
    reply_to = MessageReplySerializer(read_only=True)

    class Meta:
        model = Message
        fields = ("id", "conversation", "sender", "type", "content", "reply_to", "attachments", "reactions", "is_edited", "is_deleted", "created_at", "updated_at")
        
    def to_representation(self, instance):
        data = super().to_representation(instance)

        if instance.is_deleted:
            data["content"] = None
            data["attachments"] = []
            data["reactions"] = []
            data["reply_to"] = None

        return data


class MessageCreateSerializer(serializers.ModelSerializer):
    files = serializers.ListField(
        child=serializers.FileField(),
        write_only=True,
        required=False,
    )
    
    class Meta:
        model = Message
        fields = ("id", "conversation", "type", "content", "reply_to", "files")
        
    def validate(self, attrs):
        conversation = attrs["conversation"]
        reply_to = attrs.get("reply_to")
        user = self.context["request"].user

        # Check conversation membership
        is_participant = conversation.participants.filter(
            user=user,
            left_at__isnull=True,
        ).exists()

        if not is_participant:
            raise serializers.ValidationError({
                "conversation": "You are not a participant of this conversation."
            })

        if reply_to:
            # Reply must belong to the same conversation
            if reply_to.conversation_id != conversation.id:
                raise serializers.ValidationError({
                    "reply_to": "You can only reply to messages in this conversation."
                })

            # Prevent replying to deleted messages
            if reply_to.is_deleted:
                raise serializers.ValidationError({
                    "reply_to": "You cannot reply to a deleted message."
                })
                
        content = attrs.get("content", "").strip()
        files = attrs.get("files", [])
        message_type = attrs.get("type", Message.MessageType.TEXT)

        if not content and not files:
            raise serializers.ValidationError(
                "Message content or attachment is required."
            )

        if message_type == Message.MessageType.TEXT and files:
            raise serializers.ValidationError({
                "files": "Text messages cannot contain attachments."
            })

        if message_type != Message.MessageType.TEXT and not files:
            raise serializers.ValidationError({
                "files": "Attachments are required."
            })

        attrs["content"] = content

        return attrs
    
    @transaction.atomic
    def create(self, validated_data):
        files = validated_data.pop("files", [])
        conversation = Conversation.objects.select_for_update().get(
            pk=validated_data["conversation"].pk
        )
        validated_data["conversation"] = conversation
        message = Message.objects.create(**validated_data)
        
        if files:
            for file in files:
                MessageAttachment.objects.create(
                    message=message,
                    file=file,
                )

        conversation.last_message = message
        conversation.save(update_fields=["last_message", "updated_at"])

        return message
    

class MessageUpdateSerializer(serializers.ModelSerializer):
    content = serializers.CharField(
        allow_blank=False,
        trim_whitespace=True,
    )
    
    class Meta:
        model = Message
        fields = ("content",)
        
        
        
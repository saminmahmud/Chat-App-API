from rest_framework import serializers

from apps.accounts.utils import get_image_url
from .models import Conversation, Participant
from apps.accounts.serializers import UserMiniSerializer
from django.contrib.auth import get_user_model
from apps.accounts.models import FriendRequest
from django.db.models import Q
from django.db import transaction
from apps.messaging.serializers import MessageMiniSerializer

User = get_user_model()


class ParticipantMiniSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)
    
    class Meta:
        model = Participant
        fields = ("id", "user", "nickname")


class ConversationListSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    image = serializers.SerializerMethodField()
    last_message = MessageMiniSerializer(read_only=True)
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = ("id", "type", "name", "image", "updated_at", "last_message", "unread_count")
        
    def get_current_user(self):
        user = self.context.get("user")
        request = self.context.get("request")

        if not user and request:
            user = request.user

        return user

    def get_other_user(self, obj):
        user = self.get_current_user()

        if not user:
            return None

        for participant in obj.participants.all():
            if participant.user_id != user.id:
                return participant.user

        return None

    def get_name(self, obj):
        if obj.type == Conversation.Type.PRIVATE:
            other_user = self.get_other_user(obj)

            return f"{other_user.first_name} {other_user.last_name}" if other_user else None

        return obj.name

    def get_image(self, obj):
        if obj.type == Conversation.Type.PRIVATE:
            other_user = self.get_other_user(obj)
            image = other_user.profile_picture if other_user else None
        else:
            image = obj.image

        return get_image_url(
            image,
            self.context.get("request"),
        )

    def get_unread_count(self, obj):
        user = self.get_current_user()

        if not user:
            return 0

        participant = next(
            (
                participant
                for participant in obj.participants.all()
                if participant.user_id == user.id
                and participant.left_at is None
            ),
            None,
        )

        if not participant:
            return 0

        messages = obj.messages.filter(
            is_deleted=False,
            created_at__gte=participant.joined_at,
        ).exclude(sender=user)

        last_read_message = participant.last_read_message

        if last_read_message:
            messages = messages.filter(
                Q(created_at__gt=last_read_message.created_at) |
                Q(
                    created_at=last_read_message.created_at,
                    id__gt=last_read_message.id,
                )
            )

        return messages.count()


class ParticipantSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)
    
    class Meta:
        model = Participant
        fields = ("id", "user", "role", "nickname", "joined_at")
        

class ConversationDetailSerializer(serializers.ModelSerializer):
    participants = ParticipantSerializer(many=True, read_only=True)
    created_by = UserMiniSerializer(read_only=True)
    image = serializers.SerializerMethodField()
    
    class Meta:
        model = Conversation
        fields = ("id", "type", "name", "image", "created_by", "created_at", "updated_at", "participants")
        
    def get_image(self, obj):
        return get_image_url(
            obj.image,
            self.context.get("request"),
        )
        
        
class ConversationCreateSerializer(serializers.ModelSerializer):
    participant = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        write_only=True,
        required=False,
    )
    
    participants = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        many=True,
        write_only=True,
        required=False,
    )
    
    class Meta:
        model = Conversation
        fields = ("id", "type", "name", "image", "participant", "participants")
        
    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["image"] = get_image_url(
            instance.image,
            self.context.get("request"),
        )
        return data
        
    def validate(self, attrs):
        request = self.context["request"]
        user = request.user
        conversation_type = attrs["type"]
        
        if conversation_type == Conversation.Type.PRIVATE:
            other_user = attrs.get("participant")
            if not other_user:
                raise serializers.ValidationError("Participant is required for private conversations.")
            if other_user == user:
                raise serializers.ValidationError("You cannot create a private conversation with yourself.")
            
            # Check if the users are friends
            is_friend = FriendRequest.objects.filter(
                (Q(sender=user) & Q(receiver=other_user) & Q(status=FriendRequest.Status.ACCEPTED)) |
                (Q(sender=other_user) & Q(receiver=user) & Q(status=FriendRequest.Status.ACCEPTED))
            ).exists()
            if not is_friend:
                raise serializers.ValidationError("You can only create a private conversation with a friend.")
            
            # Check Conversation already exists
            existing = Conversation.objects.filter(
                type=Conversation.Type.PRIVATE,
                participants__user=user,
                participants__left_at__isnull=True
            ).filter(
                participants__user=other_user,
                participants__left_at__isnull=True
            ).exists()
            if existing:
                raise serializers.ValidationError("Conversation already exists.")
        
        return attrs
    
    @transaction.atomic
    def create(self, validated_data):
        request = self.context["request"]
        user = request.user
        conversation_type = validated_data["type"]
        
        if conversation_type == Conversation.Type.PRIVATE:
            other_user = validated_data.pop("participant")
            conversation = Conversation.objects.create(
                type=Conversation.Type.PRIVATE,
                **validated_data,
            )
            Participant.objects.bulk_create([
                Participant(user=user, conversation=conversation),
                Participant(user=other_user, conversation=conversation)
            ])
        else:
            participants = validated_data.pop("participants", [])
            conversation = Conversation.objects.create(
                created_by=user,
                **validated_data
            )
            Participant.objects.create(
                user=user,
                conversation=conversation,
                role=Participant.Role.ADMIN
            )
            for participant in participants:
                Participant.objects.create(
                    user=participant,
                    conversation=conversation
                )       
        return conversation


class ConversationUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Conversation
        fields = ("id", "name", "image")
    
    def to_representation(self, instance):
        data = super().to_representation(instance)
        data["image"] = get_image_url(
            instance.image,
            self.context.get("request"),
        )
        return data

class ParticipantCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Participant
        fields = ("id", "user", "conversation")
        
    def validate(self, attrs):
        request = self.context["request"]
        requesting_user = request.user if request else None
        
        conversation = attrs["conversation"]
        
        if conversation.type == Conversation.Type.PRIVATE:
            raise serializers.ValidationError("Participant can only be added to a group conversation.")

        is_admin = Participant.objects.filter(
            conversation=conversation,
            user=requesting_user,
            role=Participant.Role.ADMIN
        ).exists()
        
        if not is_admin:
            raise serializers.ValidationError("Only admins can add participants.")
        
        already_exists = Participant.objects.filter(
            conversation=conversation,
            user=attrs["user"]
        ).exists()
        
        if already_exists:
            raise serializers.ValidationError("User is already a participant.")
        
        return attrs

class ParticipantUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Participant
        fields = ("id", "role", "nickname", "last_read_message", "left_at")
        
        
        


        
    
        

from django.contrib.auth import authenticate, get_user_model
from dj_rest_auth.serializers import LoginSerializer, UserDetailsSerializer
from dj_rest_auth.registration.serializers import RegisterSerializer
from rest_framework import serializers
from apps.accounts.utils import get_image_url
from .models import BlockUser, FriendRequest
from django.db import transaction
from django.db.models import Q

User = get_user_model()


class CustomLoginSerializer(LoginSerializer):
    login = serializers.CharField()

    username = None
    email = None

    def validate(self, attrs):
        login = attrs["login"]
        password = attrs["password"]

        if "@" in login:
            try:
                user = User.objects.get(email__iexact=login)
                username = user.username
            except User.DoesNotExist:
                raise serializers.ValidationError("Invalid email.")
        else:
            username = login

        user = authenticate(
            request=self.context.get("request"),
            username=username,
            password=password,
        )

        if not user:
            raise serializers.ValidationError("Invalid credentials.")

        attrs["user"] = user
        return attrs
    
    
class LoginUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "is_active_user",
        )


class LoginResponseSerializer(serializers.Serializer):
    access = serializers.CharField()
    refresh = serializers.CharField()
    user = LoginUserSerializer()
    

class CustomRegisterSerializer(RegisterSerializer):
    username = None
    first_name = serializers.CharField(required=True, max_length=50, allow_blank=False)
    last_name = serializers.CharField(required=True, max_length=50, allow_blank=False)

    def validate_email(self, email):
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("A user with that email already exists.")
        return email
    
    def get_cleaned_data(self):
        data = super().get_cleaned_data()
        data["first_name"] = self.validated_data["first_name"]
        data["last_name"] = self.validated_data["last_name"]
        return data
    
    
class CustomUserDetailsSerializer(UserDetailsSerializer):
    profile_picture = serializers.SerializerMethodField()
    
    class Meta(UserDetailsSerializer.Meta):
        model = User
        fields = ("id", "username", "first_name", "last_name", "email", "is_active_user", "profile_picture", "bio", "last_seen", "created_at", "updated_at")
        read_only_fields = ("email", "username", "first_name", "last_name", "is_active_user", "last_seen", "created_at", "updated_at")
        
    def get_profile_picture(self, obj):
        return get_image_url(
            obj.profile_picture,
            self.context.get("request"),
        )


class UserMiniSerializer(serializers.ModelSerializer):
    profile_picture = serializers.SerializerMethodField()
    
    class Meta:
        model = User
        fields = ("id", "username", "first_name", "last_name", "profile_picture") 
        
    def get_profile_picture(self, obj):
        return get_image_url(
            obj.profile_picture,
            self.context.get("request"),
        )   


class FriendRequestSerializer(serializers.ModelSerializer):
    sender = UserMiniSerializer(read_only=True)
    receiver = UserMiniSerializer(read_only=True)
    
    class Meta:
        model = FriendRequest
        fields = ("id", "sender", "receiver", "status", "created_at", "updated_at")
        read_only_fields = fields
      
        
class FriendRequestCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = FriendRequest
        fields = ("receiver",)
        
    def validate_receiver(self, receiver):
        sender = self.context["request"].user

        if sender.id == receiver.id:
            raise serializers.ValidationError("You cannot send a friend request to yourself.")
        
        return receiver
    
    @transaction.atomic
    def create(self, validated_data):
        sender = validated_data["sender"]
        receiver = validated_data["receiver"]
        
        blocked = BlockUser.objects.filter(
            Q(blocker=sender, blocked=receiver) | Q(blocker=receiver, blocked=sender)
        ).exists() 
        
        if blocked:
            raise serializers.ValidationError({"receiver": "Friend request is not allowed."})
        
        existing_request = FriendRequest.objects.filter(
            Q(sender=sender, receiver=receiver) | Q(sender=receiver, receiver=sender),
            status__in=[FriendRequest.Status.PENDING, FriendRequest.Status.ACCEPTED,]
        ).first()
        
        if existing_request:
            if (existing_request.status == FriendRequest.Status.ACCEPTED):
                raise serializers.ValidationError({
                    "receiver": "You are already friends.",
                })

            raise serializers.ValidationError({
                "receiver": "A pending friend request already exists.",
            })
        
        friend_request, created = (
            FriendRequest.objects.get_or_create(
                sender=sender,
                receiver=receiver,
                defaults={
                    "status": FriendRequest.Status.PENDING,
                },
            )
        )

        if not created:
            friend_request.status = (
                FriendRequest.Status.PENDING
            )

            friend_request.save(
                update_fields=[
                    "status",
                    "updated_at",
                ],
            )

        return friend_request
    

class BlockUserSerializer(serializers.ModelSerializer):
    blocker = UserMiniSerializer(read_only=True)
    blocked = UserMiniSerializer(read_only=True)

    class Meta:
        model = BlockUser
        fields = ("id", "blocker", "blocked", "created_at")
        

class BlockUserCreateSerializer(serializers.ModelSerializer):
    
    class Meta:
        model = BlockUser
        fields = ("blocked",)
        
    def validate_blocked(self, value):
        if value == self.context['request'].user:
            raise serializers.ValidationError(
                "You cannot block yourself."
            )
        return value
    
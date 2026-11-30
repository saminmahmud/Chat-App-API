from rest_framework import serializers
from apps.accounts.serializers import UserMiniSerializer
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)
    sender = UserMiniSerializer(read_only=True)
    
    class Meta:
        model = Notification
        fields = ("id", "user", "sender", "description", "notification_type", "is_read", "created_at")


class NotificationCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ("id", "user", "sender", "notification_type")
        read_only_fields = ("id", "user")
     
        
class NotificationUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ("is_read",)
        
    
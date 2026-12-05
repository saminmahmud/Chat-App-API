from rest_framework import serializers
from apps.accounts.serializers import UserMiniSerializer
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)
    sender = UserMiniSerializer(read_only=True)
    
    class Meta:
        model = Notification
        fields = ("id", "user", "sender", "description", "notification_type", "is_read", "created_at")
        
    
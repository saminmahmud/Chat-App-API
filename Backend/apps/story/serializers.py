from rest_framework import serializers
from apps.accounts.serializers import UserMiniSerializer
from apps.story.models import Story


class StorySerializer(serializers.ModelSerializer):
    user = UserMiniSerializer(read_only=True)
    
    class Meta:
        model = Story
        fields = ("id", "user", "type", "text", "media", "created_at", "expired_at")


class StoryCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Story
        fields = ("id", "type", "text", "media")
        read_only_fields = ("id",)
    
    def create(self, validated_data):
        return Story.objects.create(
            user=self.context['request'].user,
            **validated_data
        )


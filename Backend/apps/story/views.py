from django.shortcuts import render
from rest_framework.response import Response
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from apps.story.serializers import StoryCreateSerializer, StorySerializer
from apps.story.models import Story, StoryReaction, StoryView
from apps.accounts.permissions import IsEmailVerified
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied


class StoryViewSet(viewsets.GenericViewSet, mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.DestroyModelMixin):
    permission_classes = [IsAuthenticated, IsEmailVerified]
        
    def get_queryset(self):
        return Story.objects.filter(expired_at__gt=timezone.now()).select_related("user")
        
    def get_serializer_class(self):
        if self.action == 'create':
            return StoryCreateSerializer
        return StorySerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        
    def perform_destroy(self, instance):
        if instance.user != self.request.user:
            raise PermissionDenied("You cannot delete someone else's story.")
        instance.delete()
        
    
    @action(detail=True, methods=['post'])
    def view(self, request, pk=None):
        story = self.get_object()
        
        if story.user == request.user:
            return Response({"detail": "You cannot view your own story.", "already_viewed": False}, status=status.HTTP_400_BAD_REQUEST)
        
        story_view, created = StoryView.objects.get_or_create(story=story, viewer=request.user)
        
        return Response({"detail": "Story viewed successfully.", "already_viewed": not created}, status=status.HTTP_200_OK)
    
    
    @action(detail=True, methods=['post'])
    def react(self, request, pk=None):
        story = self.get_object()
        emoji = request.data.get('emoji')
        
        if story.user == request.user:
            return Response(
                {"detail": "You cannot react to your own story."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if emoji not in StoryReaction.Emoji.values:
            return Response(
                {"detail": "Invalid reaction emoji."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        reaction, created = StoryReaction.objects.update_or_create(
            story=story,
            user=request.user,
            defaults={'emoji': emoji}
        )
        
        return Response({"detail": "Reaction added successfully.", "emoji": reaction.emoji})
    
    
    @action(detail=True, methods=['delete'])
    def remove_reaction(self, request, pk=None):
        story = self.get_object()

        deleted, _ = StoryReaction.objects.filter(
            story=story,
            user=request.user
        ).delete()

        if not deleted:
            return Response(
                {"detail": "Reaction not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response(
            {"detail": "Reaction removed successfully."},
            status=status.HTTP_200_OK
        )

from django.shortcuts import render
from django_filters.rest_framework import DjangoFilterBackend
from .serializers import MessageSerializer, MessageCreateSerializer, MessageReactionSerializer, MessageReactionCreateSerializer, MessageUpdateSerializer 
from .models import Message, MessageReaction
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsEmailVerified
from rest_framework.exceptions import PermissionDenied


class MessageViewSet(viewsets.ModelViewSet):
    queryset = Message.objects.select_related('conversation', 'sender', 'reply_to', 'reply_to__sender').prefetch_related('attachments', 'reactions__user', 'reply_to__attachments')
    permission_classes = [IsAuthenticated, IsEmailVerified]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["conversation"]
    
    def get_queryset(self):
        return super().get_queryset().filter(
            conversation__participants__user=self.request.user,
            conversation__participants__left_at__isnull=True,
        )
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MessageCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return MessageUpdateSerializer
        
        return MessageSerializer
    
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)
        
    def perform_update(self, serializer):
        if serializer.instance.sender_id != self.request.user.id:
            raise PermissionDenied(
                "You can only edit your own messages."
            )

        serializer.save(is_edited=True)
        
    def perform_destroy(self, instance):
        if instance.sender_id != self.request.user.id:
            raise PermissionDenied(
                "You can only delete your own messages."
            )

        instance.is_deleted = True
        instance.save(update_fields=["is_deleted", "updated_at"])
    
    
class MessageReactionViewSet(viewsets.ModelViewSet):
    queryset = MessageReaction.objects.select_related('message', 'user')
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MessageReactionCreateSerializer
        
        return MessageReactionSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

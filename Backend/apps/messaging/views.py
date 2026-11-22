from django.shortcuts import render
from .serializers import MessageSerializer, MessageCreateSerializer, MessageReactionSerializer, MessageReactionCreateSerializer, MessageUpdateSerializer 
from .models import Message, MessageReaction
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsEmailVerified


class MessageViewSet(viewsets.ModelViewSet):
    queryset = Message.objects.select_related('conversation', 'sender', 'reply_to').prefetch_related('attachments', 'reactions')
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MessageCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return MessageUpdateSerializer
        
        return MessageSerializer
    
    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)
    
    
class MessageReactionViewSet(viewsets.ModelViewSet):
    queryset = MessageReaction.objects.select_related('message', 'user')
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return MessageReactionCreateSerializer
        
        return MessageReactionSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

from django.db import transaction
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework import filters, status
from rest_framework import viewsets
from .serializers import ConversationListSerializer, ConversationDetailSerializer, ConversationCreateSerializer, ParticipantSerializer, ParticipantCreateSerializer, ParticipantUpdateSerializer, ConversationUpdateSerializer
from .models import Conversation, Participant
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsEmailVerified
from apps.realtime.services import RealtimeService
from apps.realtime.events import Event
from apps.messaging.models import Message
from rest_framework.exceptions import ValidationError


class ConversationViewSet(viewsets.ModelViewSet):
    queryset = Conversation.objects.select_related('created_by', 'last_message', 'last_message__sender').prefetch_related('participants__user', 'participants__last_read_message')
    permission_classes = [IsAuthenticated, IsEmailVerified]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['name', 'participants__user__username', 'participants__user__first_name', 'participants__user__last_name']
    
    def get_queryset(self):
        return super().get_queryset().filter(
            participants__user=self.request.user,
            participants__left_at__isnull=True,
        )
        
    def get_serializer_class(self):
        if self.action == 'list':
            return ConversationListSerializer
        elif self.action == 'retrieve':
            return ConversationDetailSerializer
        elif self.action == 'create':
            return ConversationCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return ConversationUpdateSerializer
        return ConversationDetailSerializer
    
    def perform_create(self, serializer):
        conversation = serializer.save()
        RealtimeService.broadcast_conversation_list(
            conversation,
            Event.CONVERSATION_CREATED
        )

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def mark_read(self, request, pk=None):
        conversation = self.get_object()

        participant = Participant.objects.select_for_update().get(
            conversation=conversation,
            user=request.user,
            left_at__isnull=True,
        )

        message_id = request.data.get("message_id")

        if not message_id:
            raise ValidationError({
                "message_id": "Message ID is required."
            })

        try:
            message = conversation.messages.get(pk=message_id)
        except (Message.DoesNotExist, ValueError, TypeError):
            raise ValidationError({
                "message_id": "Invalid message."
            })

        last_read = participant.last_read_message

        if last_read is None or (
            message.created_at, message.id
        ) > (
            last_read.created_at, last_read.id
        ):
            participant.last_read_message = message
            participant.save(
                update_fields=["last_read_message"]
            )

        return Response({
            "conversation": conversation.id,
            "last_read_message": participant.last_read_message_id,
        })
        
    
class ParticipantViewSet(viewsets.ModelViewSet):
    queryset = Participant.objects.select_related('user', 'conversation').prefetch_related('conversation__participants__user')
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_serializer_class(self):
        if self.action == 'create':
            return ParticipantCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return ParticipantUpdateSerializer
        
        return ParticipantSerializer
    
    def perform_create(self, serializer):
        participant = serializer.save()
        transaction.on_commit(lambda: RealtimeService.broadcast_conversation(participant.conversation, Event.CONVERSATION_PARTICIPANT_ADDED))
    
    # leave the conversation
    @action(detail=True, methods=['post'])
    def leave(self, request, pk=None):
        participant = self.get_object()
        
        if participant.user != request.user:
            return Response({"detail": "You can only leave your own conversation."}, status=status.HTTP_403_FORBIDDEN)
        
        if participant.role == Participant.Role.ADMIN:
            other_admins = Participant.objects.filter(conversation=participant.conversation, role=Participant.Role.ADMIN).exclude(user=request.user)
            
            if not other_admins.exists():
                # oldest participant becomes admin
                oldest_participant = Participant.objects.filter(conversation=participant.conversation).exclude(user=request.user).order_by('joined_at').first()
                
                if oldest_participant:
                    oldest_participant.role = Participant.Role.ADMIN
                    oldest_participant.save(update_fields=['role'])
                    
        conversation = participant.conversation
        participant.delete()
        transaction.on_commit(lambda: RealtimeService.broadcast_conversation(conversation, Event.CONVERSATION_PARTICIPANT_LEFT))
        
        if not conversation.participants.exists():
            conversation.delete()
        
        return Response({"detail": "You have left the conversation."}, status=status.HTTP_204_NO_CONTENT)
    
    # Remove a participant from the conversation
    @action(detail=True, methods=['post'])
    def remove(self, request, pk=None):
        participant = self.get_object()
        
        if not participant:
            return Response({"detail": "Participant not found."}, status=status.HTTP_404_NOT_FOUND)
        
        admin = Participant.objects.filter(conversation=participant.conversation, user=request.user, role=Participant.Role.ADMIN).first()
        
        if not admin:
            return Response({"detail": "Only admins can remove participants from the conversation."}, status=status.HTTP_403_FORBIDDEN)
        
        if participant.user == request.user:
            return Response({"detail": "You cannot remove yourself from the conversation. Use the leave option instead."}, status=status.HTTP_400_BAD_REQUEST)
        
        conversation = participant.conversation
        participant.delete()
        transaction.on_commit(lambda: RealtimeService.broadcast_conversation(conversation, Event.CONVERSATION_PARTICIPANT_REMOVED))
        
        return Response({"detail": "Participant removed from the conversation."}, status=status.HTTP_204_NO_CONTENT)
    
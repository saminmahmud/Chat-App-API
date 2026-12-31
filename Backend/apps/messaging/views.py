from django.db import transaction
from django.shortcuts import render
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.response import Response
from .serializers import MessageSerializer, MessageCreateSerializer, MessageReactionSerializer, MessageReactionCreateSerializer, MessageUpdateSerializer 
from .models import Message, MessageReaction
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from apps.accounts.permissions import IsEmailVerified
from rest_framework.exceptions import PermissionDenied, ValidationError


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
            
        if serializer.instance.is_deleted:
            raise ValidationError(
                "You cannot edit a deleted message."
            )

        serializer.save(is_edited=True)
        
    def perform_destroy(self, instance):
        if instance.sender_id != self.request.user.id:
            raise PermissionDenied(
                "You can only delete your own messages."
            )

        instance.is_deleted = True
        instance.save(update_fields=["is_deleted", "updated_at"])
    
    
class MessageReactionViewSet(viewsets.GenericViewSet):
    queryset = MessageReaction.objects.select_related("message", "user")
    permission_classes = [IsAuthenticated, IsEmailVerified,]
    serializer_class = MessageReactionCreateSerializer

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        message = Message.objects.select_for_update().get(
            pk=serializer.validated_data["message"].pk
        )

        emoji = serializer.validated_data["emoji"]
        user = request.user

        if message.is_deleted:
            raise ValidationError({
                "message": "You cannot react to a deleted message."
            })

        reaction = MessageReaction.objects.filter(
            message=message,
            user=user,
        ).first()

        # Create reaction
        if reaction is None:
            reaction = MessageReaction.objects.create(
                message=message,
                user=user,
                emoji=emoji,
            )
            action = "created"

        # Remove reaction
        elif reaction.emoji == emoji:
            reaction.delete()
            reaction = None
            action = "removed"

        # Update reaction
        else:
            reaction.emoji = emoji
            reaction.save(
                update_fields=["emoji", "updated_at"]
            )
            action = "updated"

        return Response({
            "action": action,
            "message_id": message.id,
            "reaction": MessageReactionSerializer(
                reaction,
                context=self.get_serializer_context(),
            ).data if reaction else None,
        }, status=(
            status.HTTP_201_CREATED
            if action == "created"
            else status.HTTP_200_OK
        ))

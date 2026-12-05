from rest_framework.decorators import action
from django.db import transaction
from django.db.models import Q
from django.shortcuts import render
from dj_rest_auth.views import LoginView
from drf_spectacular.utils import extend_schema
from rest_framework import viewsets, mixins
from apps.notifications.services import NotificationService
from apps.accounts.models import BlockUser, FriendRequest
from apps.accounts.permissions import IsEmailVerified
from apps.accounts.serializers import LoginResponseSerializer, LoginUserSerializer
from apps.realtime.services import RealtimeService
from .serializers import BlockUserCreateSerializer, BlockUserSerializer, FriendRequestSerializer, FriendRequestCreateSerializer
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from apps.conversations.models import Conversation, Participant
from apps.realtime.events import Event


class CustomLoginView(LoginView):
    @extend_schema(
        responses={
            200: LoginResponseSerializer
        }
    )
    def post(self, request, *args, **kwargs):
        return super().post(request, *args, **kwargs)
    
    def get_response(self):
        response = super().get_response()
        response.data['user'] = LoginUserSerializer(self.user).data
        return response


class FriendRequestViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.CreateModelMixin,
    viewsets.GenericViewSet
    ):
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_queryset(self):
        user = self.request.user

        queryset = FriendRequest.objects.select_related(
            "sender", "receiver"
        )

        if self.action in ["cancel", "sent"]:
            return queryset.filter(sender=user)

        if self.action in ["list", "accept"]:
            return queryset.filter(receiver=user)

        return queryset.filter(
            Q(sender=user) | Q(receiver=user)
        )
    
    def get_serializer_class(self):
        if self.action == 'create':
            return FriendRequestCreateSerializer
        
        return FriendRequestSerializer
    
    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        friend_request = serializer.save(sender=request.user)

        data = FriendRequestSerializer(friend_request).data

        RealtimeService.broadcast_user(
            friend_request.receiver_id,
            Event.FRIEND_REQUEST_CREATED,
            data,
        )
        
        NotificationService.friend_request_received(friend_request)

        return Response(
            data,
            status=status.HTTP_201_CREATED,
        )
        
    @action(detail=False, methods=["get"])
    def sent(self, request):
        queryset = self.filter_queryset(self.get_queryset())

        serializer = self.get_serializer(queryset, many=True)

        return Response(serializer.data)
        
    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        friend_request = self.get_object()
        
        if friend_request.status != FriendRequest.Status.PENDING:
            return Response(
                {"detail": "Only pending requests can be accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
            
        blocked = BlockUser.objects.filter(
            Q(blocker=sender, blocked=receiver) | Q(blocker=receiver, blocked=sender).exist() 
        )
        
        if blocked:
            return Response({"detail": "Friend request is not allowed."}, status=status.HTTP_400_BAD_REQUEST)
        
        friend_request.status = FriendRequest.Status.ACCEPTED
        friend_request.save(update_fields=["status", "updated_at"])
        
        conversation = Conversation.objects.create(
            type=Conversation.Type.PRIVATE
        )
        
        Participant.objects.bulk_create([
            Participant(
                user=friend_request.sender,
                conversation=conversation
            ),
            Participant(
                user=friend_request.receiver,
                conversation=conversation
            )
        ])
            
        friend_request_data = FriendRequestSerializer(
            friend_request,
        ).data
        
        conversation_data = {
            "id": str(conversation.id),
            "type": conversation.type,
            "participant_ids": [
                friend_request.sender_id,
                friend_request.receiver_id,
            ],
        }
        
        for user_id in [friend_request.sender_id, friend_request.receiver_id]:
            RealtimeService.broadcast_user(user_id, Event.FRIEND_REQUEST_ACCEPTED, friend_request_data)
            RealtimeService.broadcast_user(user_id, Event.CONVERSATION_CREATED, conversation_data)
        
        NotificationService.remove_friend_request_notification(friend_request)
        NotificationService.friend_request_accepted(friend_request)
        
        return Response({
            "detail": "Friend request accepted.",
            "friend_request": friend_request_data,
            "conversation": conversation_data,
            },
            status=status.HTTP_200_OK,
        )
        
    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        friend_request = self.get_object()

        if friend_request.status != FriendRequest.Status.PENDING:
            return Response(
                {"detail": "Only pending requests can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        friend_request.status = FriendRequest.Status.CANCELLED
        friend_request.save(update_fields=["status", "updated_at"])
        
        data = FriendRequestSerializer(friend_request).data
        
        for user_id in [friend_request.sender_id, friend_request.receiver_id]:
            RealtimeService.broadcast_user(
                user_id,
                Event.FRIEND_REQUEST_CANCELLED,
                data,
            )
        
        NotificationService.remove_friend_request_notification(friend_request)

        return Response(
            data,
            status=status.HTTP_200_OK,
        )
        

class BlockUserViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_queryset(self):
        return BlockUser.objects.filter(blocker=self.request.user).select_related("blocker", "blocked")
    
    def get_serializer_class(self):
        if self.action == 'create':
            print("CREATE SERIALIZER SELECTED")
            return BlockUserCreateSerializer
        return BlockUserSerializer
        
    def perform_create(self, serializer):
        serializer.save(blocker=self.request.user)
    
from rest_framework.decorators import action
from django.db import transaction
from django.shortcuts import render
from dj_rest_auth.views import LoginView
from drf_spectacular.utils import extend_schema
from rest_framework import viewsets, mixins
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


class FriendRequestViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_queryset(self):
        user = self.request.user

        if self.action == "cancel":
            return FriendRequest.objects.select_related("sender", "receiver").filter(sender=user)
        
        return FriendRequest.objects.select_related("sender", "receiver").filter(receiver=user)
    
    def get_serializer_class(self):
        if self.action == 'create':
            return FriendRequestCreateSerializer
        
        return FriendRequestSerializer
    
    def perform_create(self, serializer):
        friend_request = serializer.save(sender=self.request.user) 
        data = FriendRequestSerializer(friend_request).data
        RealtimeService.broadcast_user(friend_request.receiver.id, Event.FRIEND_REQUEST_CREATED, data)
        
    @action(detail=True, methods=['post'])
    def accept(self, request, pk=None):
        friend_request = self.get_object()
        
        if friend_request.status != FriendRequest.Status.PENDING:
            return Response(
                {"detail": "Only pending requests can be accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        
        with transaction.atomic():
            friend_request.status = FriendRequest.Status.ACCEPTED
            friend_request.save(update_fields=["status"])
            
            conversation = Conversation.objects.create(
                type=Conversation.Type.PRIVATE
            )
            
            participant1 = Participant.objects.create(
                user=friend_request.sender,
                conversation=conversation
            )
            
            participant2 = Participant.objects.create(
                user=friend_request.receiver,
                conversation=conversation
            )
            
        friend_request_data = FriendRequestSerializer(
            friend_request
        ).data
        
        RealtimeService.broadcast_user(friend_request.receiver.id, Event.FRIEND_REQUEST_ACCEPTED, friend_request_data)
        RealtimeService.broadcast_user(friend_request.sender.id, Event.FRIEND_REQUEST_ACCEPTED, friend_request_data)
        
        RealtimeService.broadcast_conversation(conversation, Event.CONVERSATION_CREATED)
        
        return Response(
            {"detail": "Friend request accepted."},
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
        friend_request.save(update_fields=["status"])
        
        friend_request_data = FriendRequestSerializer(friend_request).data
        RealtimeService.broadcast_user(friend_request.receiver.id, Event.FRIEND_REQUEST_CANCELLED, friend_request_data)
        RealtimeService.broadcast_user(friend_request.sender.id, Event.FRIEND_REQUEST_CANCELLED, friend_request_data)

        return Response(
            FriendRequestSerializer(friend_request).data,
            status=status.HTTP_200_OK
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
    
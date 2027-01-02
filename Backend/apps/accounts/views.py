from rest_framework.decorators import action
from django.db import transaction
from django.db.models import Q, Count
from dj_rest_auth.views import LoginView
from drf_spectacular.utils import extend_schema, OpenApiParameter
from rest_framework import viewsets, mixins
from apps.realtime.events import Event
from apps.realtime.services import RealtimeService
from apps.notifications.services import NotificationService
from apps.accounts.models import BlockUser, FriendRequest
from apps.accounts.permissions import IsEmailVerified
from apps.accounts.serializers import LoginResponseSerializer, LoginUserSerializer, UserMiniSerializer
from .serializers import BlockUserCreateSerializer, BlockUserSerializer, FriendRequestSerializer, FriendRequestCreateSerializer, User
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from apps.conversations.models import Conversation, Participant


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
        
        if self.action in ["accept", "cancel"]:
            queryset = queryset.select_for_update()

        if self.action == "sent":
            return queryset.filter(sender=user, status=FriendRequest.Status.PENDING)

        if self.action in ["list", "accept"]:
            return queryset.filter(receiver=user, status=FriendRequest.Status.PENDING)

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
    @transaction.atomic
    def accept(self, request, pk=None):
        friend_request = self.get_object()
        
        if friend_request.status != FriendRequest.Status.PENDING:
            return Response(
                {"detail": "Only pending requests can be accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )
            
        blocked = BlockUser.objects.filter(
            Q(
                blocker=friend_request.sender,
                blocked=friend_request.receiver
            ) |
            Q(
                blocker=friend_request.receiver,
                blocked=friend_request.sender
            )
        ).exists()
        
        if blocked:
            return Response({"detail": "Friend request is not allowed."}, status=status.HTTP_400_BAD_REQUEST)
        
        friend_request.status = FriendRequest.Status.ACCEPTED
        friend_request.save(update_fields=["status", "updated_at"])
        
        conversation = (
            Conversation.objects.filter(
                type=Conversation.Type.PRIVATE
            )
            .annotate(
                participant_count=Count("participants", distinct=True)
            )
            .filter(
                participant_count=2,
                participants__user_id=friend_request.sender_id
            )
            .filter(
                participants__user_id=friend_request.receiver_id
            )
            .first()
        )
        
        if conversation is None:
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
        
        NotificationService.mark_friend_request_as_read(friend_request)
        NotificationService.friend_request_accepted(friend_request)
        RealtimeService.broadcast_conversation_list(
            conversation,
            Event.CONVERSATION_CREATED
        )
        
        return Response({
            "detail": "Friend request accepted.",
            "friend_request": friend_request_data,
            "conversation": conversation_data,
            },
            status=status.HTTP_200_OK,
        )
        
    @action(detail=True, methods=['post'])
    @transaction.atomic
    def cancel(self, request, pk=None):
        print("Logged-in user:", request.user.id)
        print("Requested ID:", pk)
        print(
            FriendRequest.objects.filter(pk=pk).values(
                "id",
                "sender_id",
                "receiver_id",
                "status"
            ).first()
        )
        friend_request = self.get_object()

        if friend_request.status != FriendRequest.Status.PENDING:
            return Response(
                {"detail": "Only pending requests can be cancelled."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        friend_request.status = FriendRequest.Status.CANCELLED
        friend_request.save(update_fields=["status", "updated_at"])
        
        data = FriendRequestSerializer(friend_request).data
        
        NotificationService.remove_friend_request_notification(friend_request)

        return Response(
            data,
            status=status.HTTP_200_OK,
        )
    
    @action(detail=False, methods=["get"])
    def you_may_know(self, request):
        user = request.user
        blocked_users = BlockUser.objects.filter(blocker=user).values_list('blocked_id', flat=True)
        blocked_by_users = BlockUser.objects.filter(blocked=user).values_list('blocker_id', flat=True)
        blocked_ids = set(blocked_users) | set(blocked_by_users)

        friends_ids = FriendRequest.objects.filter(
            Q(sender=user, status__in=[
                FriendRequest.Status.PENDING,
                FriendRequest.Status.ACCEPTED,
            ]) |
            Q(receiver=user, status__in=[
                FriendRequest.Status.PENDING,
                FriendRequest.Status.ACCEPTED,
            ])
        ).values_list('sender_id', 'receiver_id')

        friends_ids = {
            receiver_id if sender_id == user.id else sender_id
            for sender_id, receiver_id in friends_ids
        }

        queryset = User.objects.exclude(
            Q(id__in=blocked_ids) | Q(id__in=friends_ids) | Q(id=user.id)
        )

        serializer = UserMiniSerializer(queryset, many=True)

        return Response(serializer.data)
    
    @extend_schema(
        parameters=[
            OpenApiParameter(
                name="search",
                type=str,
                required=False,
                description="Search friends by username, first name or last name."
            )
        ],
        responses=UserMiniSerializer(many=True)
    )
    @action(detail=False, methods=["get"],)
    def my_friends(self, request):
        user = request.user
        search = request.query_params.get("search", "").strip()

        queryset = User.objects.filter(
            Q(
                sender_friend_requests__receiver=user,
                sender_friend_requests__status=FriendRequest.Status.ACCEPTED
            ) |
            Q(
                receiver_friend_requests__sender=user,
                receiver_friend_requests__status=FriendRequest.Status.ACCEPTED
            )
        ).distinct()

        if search:
            queryset = queryset.filter(
                Q(username__icontains=search) |
                Q(first_name__icontains=search) |
                Q(last_name__icontains=search)
            )

        serializer = UserMiniSerializer(
            queryset,
            many=True,
            context=self.get_serializer_context()
        )

        return Response(serializer.data)


class BlockUserViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.CreateModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_queryset(self):
        return BlockUser.objects.filter(blocker=self.request.user).select_related("blocker", "blocked")
    
    def get_serializer_class(self):
        if self.action == 'create':
            return BlockUserCreateSerializer
        return BlockUserSerializer
        
    def perform_create(self, serializer):
        serializer.save(blocker=self.request.user)
    
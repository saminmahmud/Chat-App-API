from django.db import transaction
from rest_framework import status, viewsets, mixins
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from apps.realtime.events import Event
from apps.realtime.services import RealtimeService
from apps.notifications.services import NotificationService
from apps.notifications.models import Notification
from apps.notifications.serializers import NotificationSerializer
from apps.accounts.permissions import IsEmailVerified


class NotificationViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, mixins.DestroyModelMixin, viewsets.GenericViewSet):
    permission_classes = [IsAuthenticated, IsEmailVerified]
    serializer_class = NotificationSerializer
    
    def get_queryset(self):
        queryset = Notification.objects.filter(user=self.request.user).select_related("user", "sender")
        if self.action == "list":
            is_read = self.request.query_params.get(
                "is_read"
            )
            
            if is_read == "true":
                queryset = queryset.filter(is_read=True)

            elif is_read == "false":
                queryset = queryset.filter(is_read=False)

        return queryset
    
    @action(detail=False, methods=["get"])
    def unread_count(self, request):
        count = NotificationService.get_unread_count(request.user.id)
        return Response({"unread_count": count})
    
    @action(detail=True, methods=["patch"])
    def mark_read(self, request, pk=None):
        notification = self.get_object()  
        notification = NotificationService.mark_as_read(notification)
        return Response(self.get_serializer(notification).data)
    
    @action(detail=False, methods=["patch"])
    def mark_all_read(self, request, pk=None):
        updated_count = NotificationService.mark_all_as_read(request.user.id)
        return Response({
            "message": "All notifications marked as read.",
            "updated_count": updated_count,
            "unread_count": NotificationService.get_unread_count(request.user.id)
        })
    
    @transaction.atomic
    def destroy(self, request, *args, **kwargs):
        notification = self.get_object()
        notification_id = notification.id
        notification.delete()

        RealtimeService.broadcast_notification(
            request.user.id,
            Event.NOTIFICATION_DELETED,
            {
                "notification_ids": [notification_id],
                "unread_count": (
                    NotificationService.get_unread_count(
                        request.user.id
                    )
                ),
            }
        )

        return Response(status=status.HTTP_204_NO_CONTENT)
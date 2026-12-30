from django.db import transaction
from apps.notifications.serializers import NotificationSerializer
from apps.realtime.events import Event
from apps.realtime.services import RealtimeService
from apps.notifications.models import Notification


class NotificationService:
    @staticmethod
    def get_unread_count(user_id):
        
        return Notification.objects.filter(user_id = user_id, is_read=False).count()
    
    @classmethod
    @transaction.atomic
    def create(cls, user, notification_type, sender=None, description=None):
        notification = Notification.objects.create(user=user, sender=sender, notification_type=notification_type, description=description)
        data = NotificationSerializer(notification).data
        
        RealtimeService.broadcast_notification(user.id, Event.NOTIFICATION_CREATED, {
            "notification": data,
            "unread_count": cls.get_unread_count(user.id)
        })
        
        return notification
    
    @classmethod
    def friend_request_received(cls, friend_request):
        
        return cls.create(
            user=friend_request.receiver,
            sender=friend_request.sender,
            notification_type=Notification.Type.FRIEND_REQUEST
        )
        
    @classmethod
    def friend_request_accepted(cls, friend_request):
        
        return cls.create(
            user=friend_request.sender,
            sender=friend_request.receiver,
            notification_type=Notification.Type.FRIEND_REQUEST_ACCEPTED
        )
        
    @classmethod
    @transaction.atomic
    def remove_friend_request_notification(cls, friend_request):
        notifications = Notification.objects.filter(
            user_id=friend_request.receiver_id,
            sender_id=friend_request.sender_id,
            notification_type=Notification.Type.FRIEND_REQUEST
        )
        
        notification_ids = list(
            notifications.values_list("id", flat=True)
        )
        
        if not notification_ids:
            return
        
        notifications.delete()
        
        RealtimeService.broadcast_notification(
            friend_request.receiver_id,
            Event.NOTIFICATION_DELETED,
            {
                "notification_ids": notification_ids,
                "unread_count": cls.get_unread_count(friend_request.receiver_id)
            }
        )
        
    @classmethod
    @transaction.atomic
    def mark_as_read(cls, notification):
        if notification.is_read:
            return notification
        
        notification.is_read = True
        
        notification.save(update_fields=["is_read"])
        
        RealtimeService.broadcast_notification(
            notification.user_id,
            Event.NOTIFICATION_UPDATED,
            {
                "notification": NotificationSerializer(
                    notification
                ).data,
                "unread_count": cls.get_unread_count(
                    notification.user_id
                ),
            }
        )
        return notification
    
    @classmethod
    @transaction.atomic
    def mark_all_as_read(cls, user_id):
        updated_count = Notification.objects.filter(
            user_id=user_id,
            is_read=False
        ).update(is_read=True)
        
        unread_count = cls.get_unread_count(user_id)
        
        if updated_count:
            RealtimeService.broadcast_notification(
                user_id,
                Event.NOTIFICATION_ALL_READ,
                {
                    "updated_count": updated_count,
                    "unread_count": unread_count,
                }
            )

        return updated_count
    
    
    @classmethod
    @transaction.atomic
    def mark_friend_request_as_read(cls, friend_request):
        notification = Notification.objects.filter(
            user_id=friend_request.receiver_id,
            sender_id=friend_request.sender_id,
            notification_type=Notification.Type.FRIEND_REQUEST
        ).first()

        if notification:
            return cls.mark_as_read(notification)
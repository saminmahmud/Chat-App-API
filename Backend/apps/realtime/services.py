import logging

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db import transaction
from apps.realtime.groups import Group


logger = logging.getLogger(__name__)


class RealtimeService:

    @staticmethod
    def _broadcast(group_name, event, data=None):

        payload = {
            "type": "realtime.event",
            "event": str(event),
            "data": data if data is not None else {},
        }

        def publish():
            try:
                channel_layer = get_channel_layer()

                async_to_sync(channel_layer.group_send)(
                    group_name,
                    payload,
                )

            except Exception:
                logger.exception(
                    "Realtime broadcast failed: group=%s event=%s",
                    group_name,
                    event,
                )

        transaction.on_commit(publish)

    @classmethod
    def broadcast_user(cls, user_id, event, data=None):

        cls._broadcast(
            group_name=Group.friends(user_id),
            event=event,
            data=data,
        )

    @classmethod
    def broadcast_notification(cls, user_id, event, data=None):

        cls._broadcast(
            group_name=Group.notifications(user_id),
            event=event,
            data=data,
        )

    @classmethod
    def broadcast_conversation(
        cls,
        conversation_id,
        event,
        data=None,
    ):

        cls._broadcast(
            group_name=Group.conversation(conversation_id),
            event=event,
            data=data,
        )
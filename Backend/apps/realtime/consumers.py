from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from apps.conversations.models import Participant
from apps.realtime.events import Event
from apps.notifications.services import NotificationService
from apps.realtime.groups import Group


class ConversationListConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get("user")

        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return

        if not self.user.is_active:
            await self.close(code=4403)
            return

        self.group_name = Group.conversation_list(
            self.user.id
        )

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()
        
        await self.send_json({
            "event": "connection.established",
            "data": {
                "user_id": self.user.id,
            },
        })

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )
            
    async def receive_json(self, content, **kwargs):
        await self.send_json({
            "event": "error",
            "data": {
                "message": (
                    "Use REST API for conversation actions."
                )
            },
        })

    async def realtime_event(self, event):
        await self.send_json({
            "event": event["event"],
            "data": event["data"],
        })
        
    @database_sync_to_async
    def is_verified_user(self):
        return self.user.is_active
        

class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get("user")

        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return

        if not await self.is_verified_user():
            await self.close(code=4403)
            return

        self.conversation_id = self.scope[
            "url_route"
        ]["kwargs"]["conversation_id"]

        if not await self.is_participant():
            await self.close(code=4403)
            return

        self.group_name = Group.conversation(
            self.conversation_id
        )

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name,
        )

        await self.accept()

        await self.send_json({
            "event": Event.CONNECTION_ESTABLISHED,
            "data": {
                "conversation_id": self.conversation_id,
            },
        })

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name,
            )

    async def receive_json(self, content, **kwargs):
        await self.send_json({
            "event": Event.ERROR,
            "data": {
                "message": "Use REST API for message actions."
            },
        })

    async def realtime_event(self, event):
        if not await self.is_participant():
            await self.close(code=4403)
            return

        await self.send_json({
            "event": event["event"],
            "data": event["data"],
        })

    @database_sync_to_async
    def is_verified_user(self):
        return self.user.is_active

    @database_sync_to_async
    def is_participant(self):
        return Participant.objects.filter(
            conversation_id=self.conversation_id,
            user_id=self.user.id,
            left_at__isnull=True,
        ).exists()


class NotificationConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.user = self.scope.get('user')
        
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return
        
        if not await self.is_verified_user():
            await self.close(code=4403)
            return
        
        self.group_name = Group.notifications(self.user.id)
        
        await self.channel_layer.group_add(self.group_name, self.channel_name)
        
        await self.accept()
        
        unread_count = await self.get_unread_count()

        await self.send_json({
            "event": "connection.established",
            "data": {
                "user_id": self.user.id,
                "unread_count": unread_count,
            }
        })
        
    async def disconnect(self, close_code):

        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )
    
    async def receive_json(self, content, **kwargs):
        await self.send_json({
            "event": "error",
            "data": {
                "message": (
                    "Use REST API for notification actions."
                )
            }
        })
        
    async def realtime_event(self, event):
        await self.send_json({
            "event": event["event"],
            "data": event["data"],
        })

    @database_sync_to_async
    def is_verified_user(self):
        return self.user.is_active

    @database_sync_to_async
    def get_unread_count(self):
        return NotificationService.get_unread_count(
            self.user.id
        )
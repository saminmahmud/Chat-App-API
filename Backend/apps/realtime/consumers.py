from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from apps.notifications.services import NotificationService
from apps.realtime.groups import Group


class ChatConsumer(AsyncJsonWebsocketConsumer):
    pass


class FriendConsumer(AsyncJsonWebsocketConsumer):
    
    async def connect(self):
        self.user = self.scope.get('user')
        
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return
        
        if not await self.is_verified_user():
            await self.close(code=4403)
            return
        
        self.group_name = Group.friends(self.user.id)
        
        await self.channel_layer.group_add(self.group_name, self.channel_layer)
        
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
                self.channel_name,
            )
            
    async def receive_json(self, content, **kwargs):

        await self.send_json({
            "event": "error",
            "data": {
                "detail": "Use REST API for friend request actions.",
            },
        })
        
    async def realtime_event(self, event):
        
        await self.send_json({
            "event": event["event"],
            "data": event["data"],
        })
        
    @database_sync_to_async
    def is_verified_user(self):

        return (
            self.user.is_active
            and self.user.emailaddress_set.filter(
                verified=True,
            ).exists()
        )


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
        
        await self.channel_layer.group_add(self.group_name, self.channel_layer)
        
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
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .utils import *

class RealtimeConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user = self.scope['user']
        
        if not user.is_authenticated:
            await self.close()
            return
        
        self.user_group = user_group_name(user.id)
        
        await self.channel_layer.group_add(
            self.user_group,
            self.channel_name
        )

        await self.accept()

    async def disconnect(self, close_code):
        user = self.scope['user']
        
        if user.is_authenticated:
            await self.channel_layer.group_discard(
                self.user_group,
                self.channel_name
            )

    async def receive(self, content):
        pass

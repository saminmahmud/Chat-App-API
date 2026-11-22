from channels.generic.websocket import AsyncJsonWebsocketConsumer
from .utils import user_group_name, conversation_group_name
from .events import *
from .services import RealtimeService
from asgiref.sync import sync_to_async
from apps.conversations.models import Participant


class RealtimeConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user = self.scope['user']
        
        if not user.is_authenticated:
            await self.close()
            return
        
        await self.accept()
        
        self.user_group = user_group_name(user.id)
        
        await self.channel_layer.group_add(
            self.user_group,
            self.channel_name
        )   

    async def disconnect(self, close_code):
        user = self.scope['user']
        
        if user.is_authenticated:
            await self.channel_layer.group_discard(
                self.user_group,
                self.channel_name
            )
            
    async def receive_json(self, content):
       pass
            
    async def realtime_event(self, event):
        await self.send_json({
            "event": event["event"],
            "data": event["data"],
        })
        
    
    
    
#  event = content.get('event')
        
# if event == "join_conversation":
#     await RealtimeService.join_conversation(self, content)

# elif event == "leave_conversation":
#     await RealtimeService.leave_conversation(self, content)

# else:
#     await self.send_json(
#         {
#             "event": "error",
#             "message": "Invalid event.",
#         }
#     )
            
class ConversationConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        user = self.scope['user']
        
        if not user.is_authenticated:
            await self.close()
            return
        
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        
        self.group_name = await RealtimeService.join_conversation(
            self,
            self.conversation_id
        )
        
        await self.accept()
        
    async def disconnect(self, close_code):
        await RealtimeService.leave_conversation(
            self,
            self.conversation_id
        )
    
    async def receive_json(self, content):
        pass
        
    
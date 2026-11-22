from asgiref.sync import sync_to_async, async_to_sync
from channels.layers import get_channel_layer
from apps.conversations.models import Participant
from apps.messaging.models import Message
from .utils import conversation_group_name, user_group_name
from apps.conversations.serializers import ConversationListSerializer
from .events import Event


class RealtimeService:
    
    @staticmethod
    async def join_conversation(consumer, content):
        conversation_id = content["conversation_id"]
        user = consumer.scope['user']
        
        if not conversation_id:
            return
        
        is_participant = await sync_to_async(
            Participant.objects.filter(
                conversation_id=conversation_id,
                user=user,
                left_at__isnull=True
            ).exists
        )
            
        if not is_participant:
            await consumer.send_json(
                {
                    "event": "error",
                    "message": "Permission denied.",
                }
            )
            return
        
        group = conversation_group_name(conversation_id)
        
        await consumer.channel_layer.group_add(
            group,
            consumer.channel_name
        )
        
        await consumer.send_json({
            'event': 'joined',
            'conversation_id': conversation_id
        })
    
    @staticmethod
    async def leave_conversation(consumer, content):
        conversation_id = content["conversation_id"]
        user = consumer.scope['user']
        
        if not conversation_id:
            return
        
        is_participant = await sync_to_async(
            Participant.objects.filter(
                conversation_id=conversation_id,
                user=user,
                left_at__isnull=True
            ).exists
        )
            
        if not is_participant:
            await consumer.send_json(
                {
                    "event": "error",
                    "message": "Permission denied.",
                }
            )
            return
        
        group = conversation_group_name(conversation_id)
        
        await consumer.channel_layer.group_discard(
            group,
            consumer.channel_name
        )
        
        await consumer.send_json({
            'event': 'left',
            'conversation_id': conversation_id
        })
        
    @staticmethod
    async def typing(consumer, content):
        pass

    @staticmethod
    async def stop_typing(consumer, content):
        pass

    @staticmethod
    async def mark_read(consumer, content):
        pass
        
    @staticmethod
    def broadcast_conversation(conversation, event):
        channel_layer = get_channel_layer()
        
        conversation.refresh_from_db()
        
        for participant in conversation.participants.select_related("user"):
            serializer = ConversationListSerializer(conversation, context={"user": participant.user})
            
            group = user_group_name(participant.user_id)
            
            async_to_sync(channel_layer.group_send)(
                group,
                {
                    "type": "realtime_event",
                    "event": event,
                    "data": serializer.data
                }
            )
            
    @staticmethod
    def broadcast_user(user_id, event, data):
        channel_layer = get_channel_layer()
        
        group = user_group_name(user_id)
        
        async_to_sync(channel_layer.group_send)(
            group,
            {
                "type": "realtime_event",
                "event": event,
                "data": data
            }
        )
    
    
        
class MessageService:
    
    @staticmethod
    async def create_message(conversation_id, user, content):
        is_participant = await sync_to_async(
            Participant.objects.filter(
                conversation_id=conversation_id,
                user=user,
                left_at__isnull=True
            ).exists
        )
        
        if not is_participant:
            return None
        
        message = await sync_to_async(Message.objects.create)(
            
        )
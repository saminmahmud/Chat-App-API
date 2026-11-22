from rest_framework.test import APITestCase
from tests.base import BaseTestCase
from apps.messaging.models import Message, MessageReaction
from rest_framework import status
from django.urls import reverse
from apps.conversations.models  import Conversation, Participant


class MessageTestCase(BaseTestCase, APITestCase):
    def setUp(self):
        self.user1 = self.create_user(email="user1@gmail.com")
        self.user2 = self.create_user(email="user2@gmail.com")
        
        self.private_conversation = Conversation.objects.create(
            type=Conversation.Type.PRIVATE
        )
        
        Participant.objects.create(user=self.user1, conversation=self.private_conversation)
        Participant.objects.create(user=self.user2, conversation=self.private_conversation)
        
    def test_send_message(self):
        self.client.force_authenticate(user=self.user1)
        
        url = reverse('message-list')
        data = {
            "conversation": self.private_conversation.id,
            "content": "Hello, this is a test message."
        }
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Message.objects.count(), 1)
        self.assertEqual(Message.objects.first().content, "Hello, this is a test message.")
        
        data = {
            "conversation": self.private_conversation.id,
            "content": "Hehe, ok."
        }
        self.client.post(url, data, format='json')
        
        self.assertEqual(Message.objects.count(), 2)    
    
    def test_react_to_message(self):
        self.client.force_authenticate(user=self.user1)
        
        url = reverse('message-list')
        data = {
            "conversation": self.private_conversation.id,
            "content": "Test message."
        }
        response = self.client.post(url, data, format='json')
        message_id = response.data['id']
        
        # React to the message
        url = reverse('reaction-list')
        data = {
            "message": message_id,
            "emoji": MessageReaction.Emoji.LIKE
        }
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(MessageReaction.objects.count(), 1)
        self.assertEqual(MessageReaction.objects.first().emoji, MessageReaction.Emoji.LIKE)
        
    def test_reply_to_message(self):
        self.client.force_authenticate(user=self.user1)
        
        url = reverse('message-list')
        data = {
            "conversation": self.private_conversation.id,
            "content": "Test message."
        }
        response = self.client.post(url, data, format='json')
        message_id = response.data['id']
        
        # Reply to the message
        data = {
            "conversation": self.private_conversation.id,
            "content": "This is a reply.",
            "reply_to": message_id
        }
        response = self.client.post(url, data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Message.objects.count(), 2)
        reply_message = Message.objects.get(id=response.data['id'])
        self.assertEqual(reply_message.reply_to.id, message_id)
        
        self.private_conversation.refresh_from_db()
        self.assertEqual(self.private_conversation.last_message.id, reply_message.id)
        
        
   
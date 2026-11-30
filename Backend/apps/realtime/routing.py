from django.urls import path
from .consumers import *


websocket_urlpatterns = [
    path('ws/chat/<conversation_id>', ChatConsumer.as_asgi()),
    path('ws/friends', FriendConsumer.as_asgi()),
    path('ws/notifications', NotificationConsumer.as_asgi()),
]
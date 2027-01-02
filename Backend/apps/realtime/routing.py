from django.urls import path
from apps.realtime.consumers import *


websocket_urlpatterns = [
    path('ws/conversations/', ConversationListConsumer.as_asgi()),
    path('ws/chat/<int:conversation_id>/', ChatConsumer.as_asgi()),
    path('ws/notifications/', NotificationConsumer.as_asgi()),
]
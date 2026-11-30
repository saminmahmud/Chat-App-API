from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from apps.notifications.models import Notification
from apps.notifications.serializers import NotificationCreateSerializer, NotificationSerializer, NotificationUpdateSerializer
from apps.accounts.permissions import IsEmailVerified


class NotificationViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, IsEmailVerified]
    
    def get_queryset(self):
          return Notification.objects.filter(user=self.request.user).select_related("user", "sender")
        
    def get_serializer_class(self):
        if self.action == 'create':
            return NotificationCreateSerializer
        elif self.action in ['update', 'partial_update']:
                    return NotificationUpdateSerializer
        
        return NotificationSerializer
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    

    
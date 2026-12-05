from django.db import models
from django.conf import settings
from .utils import get_notification_description


class Notification(models.Model):
    class Type(models.TextChoices):
        FRIEND_REQUEST = "friend_request", "Friend Request"
        FRIEND_REQUEST_ACCEPTED = "friend_request_accepted", "Friend Request Accepted"
        STORY_UPLOAD = "story_upload", "Story Upload"
        STORY_REACT = "story_react", "Story React"
        STORY_EXPIRED = "story_expired", "Story Expired"
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='notifications', on_delete=models.CASCADE)
    sender = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='sent_notifications', on_delete=models.CASCADE, null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    notification_type = models.CharField(max_length=30, choices=Type.choices)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.notification_type}"
    
    class Meta:
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['user', 'is_read']),
        ]
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if self.description is None and self.notification_type:
            self.description = get_notification_description(
                self.notification_type,
                self.sender
            )

        super().save(*args, **kwargs)
            
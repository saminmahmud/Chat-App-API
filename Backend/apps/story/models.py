from django.conf import settings
from django.db import models


class Story(models.Model):
    class StoryType(models.TextChoices):
        TEXT = "text", "Text"
        IMAGE = "image", "Image"
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='stories', on_delete=models.CASCADE)
    type = models.CharField(max_length=10, choices=StoryType.choices)
    text = models.TextField(max_length=150, null=True, blank=True)
    media = models.ImageField(upload_to='story/images/', blank=True, null=True)
    thambnail = models.ImageField(upload_to='story/thambnails/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expired_at = models.DateTimeField()
    
    def __str__(self):
        return f"{self.id} - {self.user.username}"
    
    class Meta:
        ordering = ['-created_at']


class StoryView(models.Model):
    story = models.ForeignKey(Story, related_name='views', on_delete=models.CASCADE)
    viewer = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='story_viewers', on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.viewer.username
    
    class Meta:
        unique_together = ('story', 'viewer')
        ordering = ['-created_at']
    
    
class StoryReaction(models.Model):
    class Emoji(models.TextChoices):
        LIKE = "like", "👍"
        LOVE = "love", "❤️"
        LAUGH = "laugh", "😂"
        WOW = "wow", "😲"
        SAD = "sad", "😢"
        ANGRY = "angry", "😡"
        
    story = models.ForeignKey(Story, related_name='stories', on_delete=models.CASCADE)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name='story_reactions', on_delete=models.CASCADE)
    emoji = models.CharField(max_length=10, choices=Emoji.choices)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.username} - {self.story.id}"
    
    class Meta:
        unique_together = ('story', 'user')
        ordering = ['-created_at']
    
    

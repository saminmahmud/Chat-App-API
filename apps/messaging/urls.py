from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import *


router = DefaultRouter()

router.register('messages', MessageViewSet, basename='message')
router.register('reactions', MessageReactionViewSet, basename='reaction')

urlpatterns = [
    path('', include(router.urls)),
]
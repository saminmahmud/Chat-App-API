from django.utils import timezone
from datetime import timedelta


def story_expiry():
    return timezone.now() + timedelta(hours=24)
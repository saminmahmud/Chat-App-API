from django.conf import settings
from urllib.parse import urljoin


def get_image_url(image, request=None):
    if not image:
        return None

    url = image.url

    if request:
        return request.build_absolute_uri(url)

    return urljoin(settings.BACKEND_URL, url)
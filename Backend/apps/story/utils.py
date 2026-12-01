from PIL import Image
from io import BytesIO
from django.core.files.base import ContentFile


def generate_thumbnail(image, size=(300, 533)):
    img = Image.open(image)

    if img.mode not in ("RGB", "RGBA"):
        img = img.convert("RGB")

    img.thumbnail(size, Image.Resampling.LANCZOS)

    buffer = BytesIO()
    img.save(buffer, format="JPEG", quality=85, optimize=True)

    return ContentFile(buffer.getvalue())


# from .utils import generate_thumbnail


# def create(self, validated_data):
#     story = Story.objects.create(**validated_data)

#     if story.type == Story.StoryType.IMAGE and story.media:
#         thumbnail = generate_thumbnail(story.media)

#         story.thumbnail.save(
#             f"story_{story.pk}.jpg",
#             thumbnail,
#             save=True
#         )

#     return story
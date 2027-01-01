from channels.middleware import BaseMiddleware
from channels.sessions import CookieMiddleware
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from dj_rest_auth.app_settings import api_settings
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework.exceptions import AuthenticationFailed


@database_sync_to_async
def get_user_from_token(token):
    try:
        jwt_auth = JWTAuthentication()
        validated_token = jwt_auth.get_validated_token(token)
        user = jwt_auth.get_user(validated_token)

        return user if user.is_active else AnonymousUser()

    except (TokenError, AuthenticationFailed):
        return AnonymousUser()


class JWTAuthMiddleware(BaseMiddleware):

    async def __call__(self, scope, receive, send):

        scope = dict(scope)

        token = scope.get("cookies", {}).get(
            api_settings.JWT_AUTH_COOKIE
        )

        scope["user"] = (
            await get_user_from_token(token)
            if token
            else AnonymousUser()
        )

        return await super().__call__(
            scope, receive, send
        )


def JWTAuthMiddlewareStack(inner):
    return CookieMiddleware(
        JWTAuthMiddleware(inner)
    )
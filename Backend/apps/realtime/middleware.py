from http.cookies import SimpleCookie
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser
from channels.middleware import BaseMiddleware
from rest_framework_simplejwt.tokens import AccessToken
from django.contrib.auth import get_user_model

User = get_user_model()


class JWTCookieAuthMiddleware(BaseMiddleware):
    
    async def __call__(self, scope, receive, send):
        
        scope['user'] = AnonymousUser()
        
        try:
            token = self._get_access_token(scope)
            if token:
                access_token = AccessToken(token)
                user = await self._get_user(access_token)
                
                if user is not None:
                    scope['user'] = user
        except (InvalidToken, TokenError, KeyError):
            # Invalid/expired token
            pass
        
        return await super().__call__(scope, receive, send)
    
    def _get_access_token(self, scope):
        
        headers = dict(scope['headers'])
        cookie_header = headers.get(b'cookie')
        cookies = SimpleCookie()
        cookies.load(cookie_header.decode() if cookie_header else '')
        access_cookie = cookies.get('access')

        if access_cookie is None:
            return None

        return access_cookie.value

    
    @database_sync_to_async
    def _get_user(self, user_id):
        try:
            return User.objects.get(id=user_id)
        except User.DoesNotExist:
            return None
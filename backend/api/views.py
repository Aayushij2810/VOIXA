from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes, action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.authtoken.models import Token
from django.contrib.auth import login
from django.contrib.auth.models import User
from django.db import models
from datetime import datetime
from .models import Place, Friendship, Message, PasswordResetCode, UserProfile, UserSettings
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    LoginSerializer,
    PlaceSerializer,
    PlaceListSerializer,
    FriendshipSerializer,
    MessageSerializer,
)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Register a new user"""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, created = Token.objects.get_or_create(user=user)
        return Response({
            'success': True,
            'user': UserSerializer(user).data,
            'token': token.key,
            'message': 'Registration successful'
        }, status=status.HTTP_201_CREATED)
    return Response({
        'success': False,
        'message': 'Registration failed',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """Login user and return token"""
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        token, created = Token.objects.get_or_create(user=user)
        login(request, user)
        return Response({
            'success': True,
            'user': UserSerializer(user).data,
            'token': token.key,
            'message': 'Login successful'
        }, status=status.HTTP_200_OK)
    return Response({
        'success': False,
        'message': 'Login failed',
        'errors': serializer.errors
    }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    """Logout user (delete token)"""
    try:
        request.user.auth_token.delete()
    except:
        pass
    return Response({
        'success': True,
        'message': 'Logout successful'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def current_user(request):
    """Get current authenticated user"""
    profile, _ = UserProfile.objects.get_or_create(user=request.user)
    user_data = UserSerializer(request.user).data
    user_data.update({
        'display_name': profile.display_name,
        'bio': profile.bio,
        'location': profile.location,
        'profile_photo': profile.profile_photo,
        'profile_visibility': profile.profile_visibility,
        'places_visibility': profile.places_visibility,
        'interests': profile.interests,
        'discovery_style': profile.discovery_style,
    })
    return Response({
        'success': True,
        'user': user_data
    }, status=status.HTTP_200_OK)


class PlaceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Place CRUD operations
    Users can only access their own places (unless shared)
    """
    permission_classes = [IsAuthenticated]
    serializer_class = PlaceSerializer

    def get_queryset(self):
        """Return places for the current user"""
        user = self.request.user
        # Return user's own places and places shared with user
        return Place.objects.filter(
            models.Q(user=user) | models.Q(shared_with=user)
        ).distinct()

    def get_serializer_class(self):
        """Use lightweight serializer for list view"""
        if self.action == 'list':
            return PlaceListSerializer
        return PlaceSerializer

    def perform_create(self, serializer):
        """Create place for current user"""
        serializer.save(user=self.request.user)

    @action(detail=True, methods=['post'])
    def toggle_privacy(self, request, pk=None):
        """Toggle place privacy"""
        place = self.get_object()
        if place.user != request.user:
            return Response({
                'success': False,
                'message': 'Permission denied'
            }, status=status.HTTP_403_FORBIDDEN)
        
        place.is_private = not place.is_private
        place.save()
        return Response({
            'success': True,
            'is_private': place.is_private
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def count(self, request):
        """Get count of user's places"""
        count = Place.objects.filter(user=request.user).count()
        return Response({
            'success': True,
            'count': count
        }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def post_review(request):
    """
    Post a review to a place's website or restaurant website
    This endpoint will attempt to find the place and post the review
    """
    place_name = request.data.get('place_name')
    place_address = request.data.get('place_address')
    review_text = request.data.get('review')
    rating = request.data.get('rating')
    place_id = request.data.get('place_id')
    
    if not place_name or not review_text:
        return Response({
            'success': False,
            'message': 'Place name and review are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # TODO: Integrate with Google Places API to find place website
    # TODO: Post review to place's website (Google My Business, Yelp, etc.)
    # For now, we'll save the review to our database and return success
    
    # Try to find the place in our database
    place = None
    if place_id:
        try:
            place = Place.objects.get(id=place_id, user=request.user)
            # Update place with review
            place.review = review_text
            if rating:
                # Note: Place model doesn't have rating field yet
                # You may want to add it
                pass
            place.save()
        except Place.DoesNotExist:
            pass
    
    # In a real implementation, you would:
    # 1. Use Google Places API to find the place's website
    # 2. Post the review to that website (Google My Business, Yelp, etc.)
    # 3. Handle different platforms (Google, Yelp, TripAdvisor, etc.)
    
    return Response({
        'success': True,
        'message': f'Review posted for {place_name}. Note: This is a placeholder - actual website posting requires API integration.',
        'place_name': place_name,
        'review': review_text,
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def search_users(request):
    """
    Search users by username
    """
    username_query = request.GET.get('username', '').strip()
    
    if not username_query:
        return Response({
            'success': True,
            'results': []
        }, status=status.HTTP_200_OK)
    
    # Search users by username (case-insensitive)
    users = User.objects.filter(
        username__icontains=username_query
    ).exclude(id=request.user.id)[:20]
    
    serializer = UserSerializer(users, many=True)
    results = list(serializer.data)
    # Include current user in results if their username matches (so they see "That's you")
    if username_query.lower() in request.user.username.lower():
        current_data = UserSerializer(request.user).data
        current_data['is_me'] = True
        results.insert(0, current_data)
    return Response({
        'success': True,
        'results': results
    }, status=status.HTTP_200_OK)


def _are_friends(user_a, user_b):
    """Check if two users are friends (accepted friendship)."""
    if user_a.id == user_b.id:
        return True
    return Friendship.objects.filter(
        models.Q(from_user=user_a, to_user=user_b) | models.Q(from_user=user_b, to_user=user_a),
        status='accepted'
    ).exists()


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_user_public_profile(request, user_id):
    """
    Get public profile of another user (places count, followers, following, bio, reviews).
    Respects profile_visibility and places_visibility.
    """
    if request.user.id == user_id:
        return Response({'success': False, 'message': 'Use /auth/me/ for your own profile'}, status=status.HTTP_400_BAD_REQUEST)
    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({'success': False, 'message': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    profile = getattr(user, 'profile', None)
    if not profile:
        UserProfile.objects.get_or_create(user=user)
        profile = user.profile
    is_friend = _are_friends(request.user, user)
    is_self = request.user.id == user.id
    # Profile visibility: public / friends / private
    show_profile = (
        profile.profile_visibility == 'public' or
        (profile.profile_visibility == 'friends' and (is_friend or is_self)) or
        is_self
    )
    # Places visibility: everyone / friends / only_me
    show_places = (
        profile.places_visibility == 'everyone' or
        (profile.places_visibility == 'friends' and (is_friend or is_self)) or
        is_self
    )
    places_count = Place.objects.filter(user=user).count()
    followers_count = Friendship.objects.filter(to_user=user, status='accepted').count()
    following_count = Friendship.objects.filter(from_user=user, status='accepted').count()
    # Pending: sent by me to them
    request_sent = Friendship.objects.filter(from_user=request.user, to_user=user, status='pending').exists()
    # Pending: they sent to me
    request_received = Friendship.objects.filter(from_user=user, to_user=request.user, status='pending').exists()
    payload = {
        'success': True,
        'id': user.id,
        'username': user.username,
        'places_count': places_count,
        'followers_count': followers_count,
        'following_count': following_count,
        'request_sent': request_sent,
        'request_received': request_received,
        'is_friend': is_friend,
    }
    if show_profile:
        payload['display_name'] = profile.display_name or user.username
        payload['bio'] = profile.bio
        payload['location'] = profile.location
        payload['profile_photo'] = profile.profile_photo
    else:
        payload['display_name'] = user.username
        payload['bio'] = None
        payload['location'] = None
        payload['profile_photo'] = None
    if show_places:
        places = Place.objects.filter(user=user).order_by('-created_at')[:20]
        from .serializers import PlaceListSerializer
        payload['places'] = PlaceListSerializer(places, many=True, context={'request': request}).data
    else:
        payload['places'] = []
    return Response(payload, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_friend_request(request):
    """
    Send a friend request
    """
    to_user_id = request.data.get('to_user_id')
    
    if not to_user_id:
        return Response({
            'success': False,
            'message': 'to_user_id is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        to_user = User.objects.get(id=to_user_id)
    except User.DoesNotExist:
        return Response({
            'success': False,
            'message': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    if to_user.id == request.user.id:
        return Response({
            'success': False,
            'message': 'Cannot send friend request to yourself'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if friendship already exists
    friendship, created = Friendship.objects.get_or_create(
        from_user=request.user,
        to_user=to_user,
        defaults={'status': 'pending'}
    )
    
    if not created:
        if friendship.status == 'accepted':
            return Response({
                'success': False,
                'message': 'Already friends'
            }, status=status.HTTP_400_BAD_REQUEST)
        elif friendship.status == 'pending':
            return Response({
                'success': False,
                'message': 'Friend request already sent'
            }, status=status.HTTP_400_BAD_REQUEST)
        else:
            # Reset rejected request
            friendship.status = 'pending'
            friendship.save()
    
    serializer = FriendshipSerializer(friendship)
    return Response({
        'success': True,
        'message': 'Friend request sent',
        'friendship': serializer.data
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_friend_request(request, request_id):
    """
    Accept a friend request
    """
    try:
        friendship = Friendship.objects.get(
            id=request_id,
            to_user=request.user,
            status='pending'
        )
        friendship.status = 'accepted'
        friendship.save()
        
        serializer = FriendshipSerializer(friendship)
        return Response({
            'success': True,
            'message': 'Friend request accepted',
            'friendship': serializer.data
        }, status=status.HTTP_200_OK)
    except Friendship.DoesNotExist:
        return Response({
            'success': False,
            'message': 'Friend request not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_friends(request):
    """
    Get user's friends (accepted friendships)
    """
    # Get users who are friends (either direction)
    friendships = Friendship.objects.filter(
        models.Q(from_user=request.user) | models.Q(to_user=request.user),
        status='accepted'
    )
    
    friends = []
    for friendship in friendships:
        if friendship.from_user.id == request.user.id:
            friends.append(friendship.to_user)
        else:
            friends.append(friendship.from_user)
    
    serializer = UserSerializer(friends, many=True)
    return Response({
        'success': True,
        'friends': serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_friend_requests(request):
    """
    Get pending friend requests for the current user (received)
    """
    requests = Friendship.objects.filter(
        to_user=request.user,
        status='pending'
    )
    
    serializer = FriendshipSerializer(requests, many=True)
    return Response({
        'success': True,
        'requests': serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_requests_sent(request):
    """
    Get pending friend requests the current user has sent
    """
    sent = Friendship.objects.filter(
        from_user=request.user,
        status='pending'
    )
    serializer = FriendshipSerializer(sent, many=True)
    return Response({
        'success': True,
        'requests': serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_message(request):
    """
    Send a message
    """
    receiver_id = request.data.get('receiver_id')
    content = request.data.get('content', '').strip()
    place_id = request.data.get('place_id')
    
    if not receiver_id or not content:
        return Response({
            'success': False,
            'message': 'receiver_id and content are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        receiver = User.objects.get(id=receiver_id)
    except User.DoesNotExist:
        return Response({
            'success': False,
            'message': 'Receiver not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    # Check if users are friends
    are_friends = Friendship.objects.filter(
        models.Q(from_user=request.user, to_user=receiver) |
        models.Q(from_user=receiver, to_user=request.user),
        status='accepted'
    ).exists()
    
    if not are_friends:
        return Response({
            'success': False,
            'message': 'You can only message friends'
        }, status=status.HTTP_403_FORBIDDEN)
    
    place = None
    if place_id:
        try:
            place = Place.objects.get(id=place_id, user=request.user)
        except Place.DoesNotExist:
            pass
    elif request.data.get('place_data'):
        # For venues that aren't saved places, create a temporary place entry
        # or store the place data in the message content
        place_data = request.data.get('place_data')
        # We'll store this in the message content itself for now
        # In a production app, you might want to create a separate VenueShare model
        pass
    
    message = Message.objects.create(
        sender=request.user,
        receiver=receiver,
        content=content,
        place_shared=place
    )
    
    serializer = MessageSerializer(message)
    return Response({
        'success': True,
        'message': serializer.data
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_messages(request):
    """
    Get messages between current user and another user
    """
    user_id = request.GET.get('user_id')
    
    if not user_id:
        return Response({
            'success': False,
            'message': 'user_id is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        other_user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({
            'success': False,
            'message': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    messages = Message.objects.filter(
        models.Q(sender=request.user, receiver=other_user) |
        models.Q(sender=other_user, receiver=request.user)
    ).order_by('created_at')
    
    # Mark messages as read
    Message.objects.filter(
        sender=other_user,
        receiver=request.user,
        is_read=False
    ).update(is_read=True)
    
    serializer = MessageSerializer(messages, many=True)
    return Response({
        'success': True,
        'messages': serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_chats(request):
    """
    Get list of chats (conversations) for current user
    """
    # Get all users the current user has messaged or been messaged by
    message_users = Message.objects.filter(
        models.Q(sender=request.user) | models.Q(receiver=request.user)
    ).values_list('sender_id', 'receiver_id').distinct()
    
    user_ids = set()
    for sender_id, receiver_id in message_users:
        if sender_id != request.user.id:
            user_ids.add(sender_id)
        if receiver_id != request.user.id:
            user_ids.add(receiver_id)
    
    chats = []
    for user_id in user_ids:
        try:
            user = User.objects.get(id=user_id)
            last_message = Message.objects.filter(
                models.Q(sender=request.user, receiver=user) |
                models.Q(sender=user, receiver=request.user)
            ).order_by('-created_at').first()
            
            unread_count = Message.objects.filter(
                sender=user,
                receiver=request.user,
                is_read=False
            ).count()
            
            chats.append({
                'id': f'chat_{user.id}',
                'user': UserSerializer(user).data,
                'last_message': last_message.content if last_message else None,
                'last_message_time': last_message.created_at if last_message else None,
                'unread_count': unread_count,
            })
        except User.DoesNotExist:
            continue
    
    # Sort by last message time (most recent first)
    chats.sort(key=lambda x: x['last_message_time'] if x['last_message_time'] else None, reverse=True)
    
    return Response({
        'success': True,
        'chats': chats
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def share_place(request):
    """
    Share a place with another user
    """
    place_id = request.data.get('place_id')
    user_id = request.data.get('user_id')
    
    if not place_id or not user_id:
        return Response({
            'success': False,
            'message': 'place_id and user_id are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        place = Place.objects.get(id=place_id, user=request.user)
        target_user = User.objects.get(id=user_id)
    except Place.DoesNotExist:
        return Response({
            'success': False,
            'message': 'Place not found'
        }, status=status.HTTP_404_NOT_FOUND)
    except User.DoesNotExist:
        return Response({
            'success': False,
            'message': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    # Add user to shared_with
    place.shared_with.add(target_user)
    
    # Optionally send a message about the shared place
    are_friends = Friendship.objects.filter(
        models.Q(from_user=request.user, to_user=target_user) |
        models.Q(from_user=target_user, to_user=request.user),
        status='accepted'
    ).exists()
    
    if are_friends:
        Message.objects.create(
            sender=request.user,
            receiver=target_user,
            content=f"Shared a place: {place.name or 'Unnamed Place'}",
            place_shared=place
        )
    
    return Response({
        'success': True,
        'message': 'Place shared successfully'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password(request):
    """
    Send password reset verification code to email
    """
    import random
    import string
    
    email = request.data.get('email', '').strip().lower()
    
    if not email:
        return Response({
            'success': False,
            'message': 'Email is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if user exists
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        # Don't reveal if email exists for security
        return Response({
            'success': True,
            'message': 'If the email exists, a verification code has been sent.'
        }, status=status.HTTP_200_OK)
    
    # Generate 6-digit code
    code = ''.join(random.choices(string.digits, k=6))
    
    # Store code (expire old codes)
    PasswordResetCode.objects.filter(email=email, used=False).update(used=True)
    PasswordResetCode.objects.create(email=email, code=code)
    
    # TODO: Send email with code
    # For now, log it (in production, send actual email)
    print(f"Password reset code for {email}: {code}")
    
    return Response({
        'success': True,
        'message': 'Verification code sent to your email'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_reset_code(request):
    """
    Verify password reset code
    """
    email = request.data.get('email', '').strip().lower()
    code = request.data.get('code', '').strip()
    
    if not email or not code:
        return Response({
            'success': False,
            'message': 'Email and code are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Check code (within last 15 minutes)
    from django.utils import timezone
    from datetime import timedelta
    
    reset_code = PasswordResetCode.objects.filter(
        email=email,
        code=code,
        used=False,
        created_at__gte=timezone.now() - timedelta(minutes=15)
    ).first()
    
    if not reset_code:
        return Response({
            'success': False,
            'message': 'Invalid or expired verification code'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    return Response({
        'success': True,
        'message': 'Code verified successfully'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_confirm(request):
    """
    Reset password with verified code
    """
    email = request.data.get('email', '').strip().lower()
    code = request.data.get('code', '').strip()
    new_password = request.data.get('new_password', '')
    
    if not email or not code or not new_password:
        return Response({
            'success': False,
            'message': 'Email, code, and new password are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if len(new_password) < 3:
        return Response({
            'success': False,
            'message': 'Password must be at least 3 characters'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Verify code
    from django.utils import timezone
    from datetime import timedelta
    
    reset_code = PasswordResetCode.objects.filter(
        email=email,
        code=code,
        used=False,
        created_at__gte=timezone.now() - timedelta(minutes=15)
    ).first()
    
    if not reset_code:
        return Response({
            'success': False,
            'message': 'Invalid or expired verification code'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Update password
    try:
        user = User.objects.get(email=email)
        user.set_password(new_password)
        user.save()
        
        # Mark code as used
        reset_code.used = True
        reset_code.save()
        
        return Response({
            'success': True,
            'message': 'Password reset successfully'
        }, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({
            'success': False,
            'message': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def update_profile(request):
    """
    Get or update user profile
    """
    profile, created = UserProfile.objects.get_or_create(user=request.user)
    
    if request.method == 'GET':
        return Response({
            'success': True,
            'display_name': profile.display_name,
            'username': request.user.username,
            'bio': profile.bio,
            'location': profile.location,
            'profile_photo': profile.profile_photo,
            'profile_visibility': profile.profile_visibility,
            'places_visibility': profile.places_visibility,
            'interests': profile.interests,
            'discovery_style': profile.discovery_style,
        }, status=status.HTTP_200_OK)
    
    # PUT - Update profile
    data = request.data
    
    if 'display_name' in data:
        profile.display_name = data['display_name']
    if 'bio' in data:
        profile.bio = data['bio']
    if 'location' in data:
        profile.location = data['location']
    if 'profile_photo' in data:
        profile.profile_photo = data['profile_photo']
    if 'profile_visibility' in data:
        profile.profile_visibility = data['profile_visibility']
    if 'places_visibility' in data:
        profile.places_visibility = data['places_visibility']
    if 'interests' in data:
        profile.interests = data['interests']
    if 'discovery_style' in data:
        profile.discovery_style = data['discovery_style']
    if 'username' in data:
        # Check if username is available
        username = data['username']
        if User.objects.filter(username=username).exclude(id=request.user.id).exists():
            return Response({
                'success': False,
                'message': 'Username already taken'
            }, status=status.HTTP_400_BAD_REQUEST)
        request.user.username = username
        request.user.save()
    
    profile.save()
    
    return Response({
        'success': True,
        'message': 'Profile updated successfully'
    }, status=status.HTTP_200_OK)


@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
def get_settings(request):
    """
    Get or update user settings
    """
    settings_obj, created = UserSettings.objects.get_or_create(user=request.user)
    
    if request.method == 'GET':
        return Response({
            'success': True,
            'email': request.user.email,
            'default_save_mode': settings_obj.default_save_mode,
            'public_review_toggle': settings_obj.public_review_toggle,
            'photo_visibility': settings_obj.photo_visibility,
            'notifications': settings_obj.notifications,
            'discovery': settings_obj.discovery,
        }, status=status.HTTP_200_OK)
    
    # PUT - Update settings
    data = request.data
    
    if 'email' in data:
        request.user.email = data['email']
        request.user.save()
    if 'default_save_mode' in data:
        settings_obj.default_save_mode = data['default_save_mode']
    if 'public_review_toggle' in data:
        settings_obj.public_review_toggle = data['public_review_toggle']
    if 'photo_visibility' in data:
        settings_obj.photo_visibility = data['photo_visibility']
    if 'notifications' in data:
        settings_obj.notifications = data['notifications']
    if 'discovery' in data:
        settings_obj.discovery = data['discovery']
    
    settings_obj.save()
    
    return Response({
        'success': True,
        'message': 'Settings updated successfully'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def change_password(request):
    """
    Change user password
    """
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')
    
    if not old_password or not new_password:
        return Response({
            'success': False,
            'message': 'Old password and new password are required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if len(new_password) < 3:
        return Response({
            'success': False,
            'message': 'Password must be at least 3 characters'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if not request.user.check_password(old_password):
        return Response({
            'success': False,
            'message': 'Current password is incorrect'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    request.user.set_password(new_password)
    request.user.save()
    
    return Response({
        'success': True,
        'message': 'Password changed successfully'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def delete_account(request):
    """
    Delete user account
    """
    password = request.data.get('password')
    
    if not password:
        return Response({
            'success': False,
            'message': 'Password is required'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if not request.user.check_password(password):
        return Response({
            'success': False,
            'message': 'Incorrect password'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Delete user (cascade will handle related objects)
    request.user.delete()
    
    return Response({
        'success': True,
        'message': 'Account deleted successfully'
    }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_followers(request):
    """
    Get user's followers
    """
    # Get users who have sent friend requests to current user that are accepted
    friendships = Friendship.objects.filter(
        to_user=request.user,
        status='accepted'
    )
    
    followers = [friendship.from_user for friendship in friendships]
    
    serializer = UserSerializer(followers, many=True)
    return Response({
        'success': True,
        'followers': serializer.data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def remove_friend(request, user_id):
    """
    Remove friend/unfollow user
    """
    try:
        target_user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        return Response({
            'success': False,
            'message': 'User not found'
        }, status=status.HTTP_404_NOT_FOUND)
    
    # Remove friendship in both directions
    Friendship.objects.filter(
        models.Q(from_user=request.user, to_user=target_user) |
        models.Q(from_user=target_user, to_user=request.user)
    ).delete()
    
    return Response({
        'success': True,
        'message': 'Friend removed successfully'
    }, status=status.HTTP_200_OK)


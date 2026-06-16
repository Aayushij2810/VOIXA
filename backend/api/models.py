from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone


class Place(models.Model):
    """
    Place model for VOIXA
    Private by default - no ratings, no public reviews
    """
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='places')
    latitude = models.DecimalField(max_digits=9, decimal_places=6)
    longitude = models.DecimalField(max_digits=9, decimal_places=6)
    timestamp = models.DateTimeField(default=timezone.now)
    name = models.CharField(max_length=255, blank=True, null=True)
    photo = models.ImageField(upload_to='places/', blank=True, null=True)
    note = models.TextField(blank=True, null=True)
    review = models.TextField(blank=True, null=True)  # Authentic review (public)
    is_private = models.BooleanField(default=True)
    shared_with = models.ManyToManyField(
        User,
        related_name='shared_places',
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['is_private']),
        ]

    def __str__(self):
        return f"{self.user.username}'s place at ({self.latitude}, {self.longitude})"


class Friendship(models.Model):
    """
    Friendship/Following model
    """
    from_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='friendships_sent')
    to_user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='friendships_received')
    status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('accepted', 'Accepted'),
            ('rejected', 'Rejected'),
        ],
        default='pending'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['from_user', 'to_user']
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.from_user.username} -> {self.to_user.username} ({self.status})"


class Message(models.Model):
    """
    Chat message model
    """
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_messages')
    content = models.TextField()
    place_shared = models.ForeignKey(
        Place,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='shared_in_messages'
    )
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
        indexes = [
            models.Index(fields=['sender', 'receiver', '-created_at']),
        ]

    def __str__(self):
        return f"{self.sender.username} -> {self.receiver.username}: {self.content[:50]}"


class PasswordResetCode(models.Model):
    """
    Temporary storage for password reset verification codes
    """
    email = models.EmailField()
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    used = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Reset code for {self.email}"


class UserProfile(models.Model):
    """
    Extended user profile information
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    display_name = models.CharField(max_length=255, blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    location = models.CharField(max_length=255, blank=True, null=True)
    profile_photo = models.TextField(blank=True, null=True)  # Base64 encoded or URL
    profile_visibility = models.CharField(
        max_length=20,
        choices=[('public', 'Public'), ('friends', 'Friends Only'), ('private', 'Private')],
        default='public'
    )
    places_visibility = models.CharField(
        max_length=20,
        choices=[('everyone', 'Everyone'), ('friends', 'Friends'), ('only_me', 'Only Me')],
        default='only_me'
    )
    interests = models.JSONField(default=list, blank=True)
    discovery_style = models.CharField(
        max_length=20,
        choices=[('quiet', 'Quiet gems'), ('popular', 'Popular spots'), ('friends', 'Friends-only')],
        default='quiet'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Profile for {self.user.username}"


class UserSettings(models.Model):
    """
    User settings and preferences
    """
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='settings')
    default_save_mode = models.CharField(max_length=20, default='private')
    public_review_toggle = models.CharField(max_length=20, default='ask')
    photo_visibility = models.CharField(max_length=20, default='private')
    notifications = models.JSONField(default=dict, blank=True)
    discovery = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Settings for {self.user.username}"

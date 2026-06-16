from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from .models import Place, Friendship, Message


class UserSerializer(serializers.ModelSerializer):
    """User serializer for API responses"""
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'first_name', 'last_name']
        read_only_fields = ['id']


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    password = serializers.CharField(write_only=True, min_length=3)
    password_confirm = serializers.CharField(write_only=True, min_length=3)
    email = serializers.EmailField(required=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password_confirm', 'first_name', 'last_name']

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password": "Passwords don't match"})
        
        # Ensure email is provided and not empty
        email = attrs.get('email', '').strip()
        if not email:
            raise serializers.ValidationError({"email": "Email is required"})
        
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = User.objects.create_user(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')

        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError('Invalid username or password')
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled')
            attrs['user'] = user
        else:
            raise serializers.ValidationError('Must include username and password')
        return attrs


class PlaceSerializer(serializers.ModelSerializer):
    """Serializer for Place model"""
    user = UserSerializer(read_only=True)
    photo_url = serializers.SerializerMethodField()
    shared_with = UserSerializer(many=True, read_only=True)
    shared_with_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        source='shared_with',
        write_only=True,
        required=False
    )

    class Meta:
        model = Place
        fields = [
            'id',
            'user',
            'latitude',
            'longitude',
            'timestamp',
            'name',
            'photo',
            'photo_url',
            'note',
            'review',
            'is_private',
            'shared_with',
            'shared_with_ids',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']

    def get_photo_url(self, obj):
        """Return photo URL if photo exists"""
        if obj.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.photo.url)
            return obj.photo.url
        return None

    def create(self, validated_data):
        """Create a new place for the current user"""
        validated_data['user'] = self.context['request'].user
        shared_with_ids = validated_data.pop('shared_with', [])
        place = Place.objects.create(**validated_data)
        if shared_with_ids:
            place.shared_with.set(shared_with_ids)
        return place

    def update(self, instance, validated_data):
        """Update an existing place"""
        shared_with_ids = validated_data.pop('shared_with', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if shared_with_ids is not None:
            instance.shared_with.set(shared_with_ids)
        return instance


class PlaceListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for place lists"""
    photo_url = serializers.SerializerMethodField()

    class Meta:
        model = Place
        fields = [
            'id',
            'latitude',
            'longitude',
            'timestamp',
            'name',
            'photo_url',
            'review',
            'is_private',
            'created_at',
        ]

    def get_photo_url(self, obj):
        """Return photo URL if photo exists"""
        if obj.photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.photo.url)
            return obj.photo.url
        return None


class FriendshipSerializer(serializers.ModelSerializer):
    """Serializer for Friendship model"""
    from_user = UserSerializer(read_only=True)
    to_user = UserSerializer(read_only=True)

    class Meta:
        model = Friendship
        fields = ['id', 'from_user', 'to_user', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class MessageSerializer(serializers.ModelSerializer):
    """Serializer for Message model"""
    sender = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    place_shared = PlaceListSerializer(read_only=True)

    class Meta:
        model = Message
        fields = [
            'id',
            'sender',
            'receiver',
            'content',
            'place_shared',
            'is_read',
            'created_at',
        ]
        read_only_fields = ['id', 'sender', 'created_at']

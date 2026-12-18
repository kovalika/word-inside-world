from rest_framework import serializers
from .models import Country, Review, Favorite


class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ('id', 'name', 'description', 'flag_url', 'average_rating')
        read_only_fields = ('id', 'average_rating')
        
class ReviewSerializer(serializers.ModelSerializer):
    author_username = serializers.CharField(source='author.username', read_only=True)

    class Meta:
        model = Review
        fields = ('id', 'country', 'author', 'author_username', 'text', 'rating', 'created_at')
        read_only_fields = ('id', 'country', 'author', 'author_username', 'created_at')
        
class FavoriteSerializer(serializers.ModelSerializer):
    country = CountrySerializer(read_only=True)

    class Meta:
        model = Favorite
        fields = ('id', 'country', 'created_at')
        read_only_fields = ('id', 'country', 'created_at')
from rest_framework import filters, generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404
from .models import Country, Review, Favorite
from .serializers import CountrySerializer, ReviewSerializer, FavoriteSerializer


class CountryListView(generics.ListAPIView):
    queryset = Country.objects.all()
    serializer_class = CountrySerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['average_rating', 'name', 'id']
    ordering = ['-average_rating']

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search')
        if search:
            search_lower = search.lower()
            ids = [c.id for c in queryset if search_lower in c.name.lower()]
            queryset = queryset.filter(id__in=ids)
        return queryset


class CountryDetailView(generics.RetrieveAPIView):
    queryset = Country.objects.all()
    serializer_class = CountrySerializer
    permission_classes = [permissions.AllowAny]
    
class CountryReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        country = get_object_or_404(Country, pk=self.kwargs['country_id'])
        return Review.objects.filter(country=country).select_related('author')

    def perform_create(self, serializer):
        country = get_object_or_404(Country, pk=self.kwargs['country_id'])
        serializer.save(author=self.request.user, country=country)
        
        
class FavoriteListView(generics.ListAPIView):
    serializer_class = FavoriteSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(user=self.request.user).select_related('country')
    
    
    
class FavoriteToggleDeleteView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, country_id):
        country = get_object_or_404(Country, pk=country_id)
        favorite, created = Favorite.objects.get_or_create(
            user=request.user,
            country=country,
        )
        if not created:
            return Response(
                {'detail': 'Страна уже добавлена в избранное.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = FavoriteSerializer(favorite)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    def delete(self, request, country_id):
        country = get_object_or_404(Country, pk=country_id)
        deleted_count, _ = Favorite.objects.filter(
            user=request.user,
            country=country,
        ).delete()
        if deleted_count == 0:
            return Response(
                {'detail': 'Страны нет в избранном.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)
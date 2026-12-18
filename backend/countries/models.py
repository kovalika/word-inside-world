from django.db import models
from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db.models import Avg


class Country(models.Model):
    name = models.CharField(max_length=120, unique=True)
    description = models.TextField()
    flag_url = models.URLField(blank=True)
    average_rating = models.DecimalField(
        max_digits=3,
        decimal_places=2,
        default=0,
    )

    def update_average_rating(self):
        avg_val = self.reviews.aggregate(avg=Avg('rating'))['avg']
        self.average_rating = round(avg_val, 2) if avg_val is not None else 0
        self.save(update_fields=['average_rating'])

    def __str__(self):
        return self.name


class Review(models.Model):
    country = models.ForeignKey(
        Country,
        on_delete=models.CASCADE,
        related_name='reviews',
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews',
    )
    text = models.TextField()
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.country.update_average_rating()

    def delete(self, *args, **kwargs):
        country = self.country
        super().delete(*args, **kwargs)
        country.update_average_rating()

    def __str__(self):
        return f'{self.author} — {self.country} ({self.rating}/5)'


class Favorite(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorites',
    )
    country = models.ForeignKey(
        Country,
        on_delete=models.CASCADE,
        related_name='favorited_by',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'country'],
                name='unique_user_country_favorite',
            )
        ]

    def __str__(self):
        return f'{self.user} -> {self.country}'
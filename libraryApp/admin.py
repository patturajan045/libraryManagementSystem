from django.contrib import admin

# Register your models here.
from .models import Category , Book , IssuedBook , Member , Fine

admin.site.register(Category)
admin.site.register(Book)
admin.site.register(IssuedBook)
admin.site.register(Member)
admin.site.register(Fine)

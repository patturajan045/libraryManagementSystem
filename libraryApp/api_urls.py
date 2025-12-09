from django.urls import path , include
from rest_framework.routers import DefaultRouter
from .import views
from .views import(
    CategoryViewSet,
    BookViewSet,
    MemberViewSet,
    IssuedBookViewSet,
    FineViewSet,
)

router = DefaultRouter()
router.register(r'categories',CategoryViewSet)
router.register(r'books',BookViewSet)
router.register(r'members',MemberViewSet)
router.register(r'issuedbooks',IssuedBookViewSet)
router.register(r'fines',FineViewSet)

urlpatterns = [
    path('',include(router.urls)),
]

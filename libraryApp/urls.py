from django.urls import path 
from .import views

urlpatterns = [
    
    path('', views.index, name='index'),
    path('books/', views.books, name='books'),
    path('categories/', views.categories, name='categories'),
    path('fines/', views.fines, name='fines'),
    path('issued-books/', views.issued_books, name='issued_books'),
    path('members/', views.members, name='members'),

]

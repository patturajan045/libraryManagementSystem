from django.shortcuts import render
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from datetime import date
from .models import Category , Book , Member , IssuedBook , Fine
from .serializers import (
    CategorySerializer ,
    BookSerializer ,
    MemberSerializer ,
    IssuedBookSerializer ,
    FineSerializer ,
)

# Create your views here.

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all()
    serializer_class = BookSerializer

class MemberViewSet(viewsets.ModelViewSet):
    queryset = Member.objects.all()
    serializer_class = MemberSerializer

class IssuedBookViewSet(viewsets.ModelViewSet):
    queryset = IssuedBook.objects.all()
    serializer_class = IssuedBookSerializer

    @action(detail=False, methods=['get'])
    def overdue(self, request):
        overdue_books = IssuedBook.objects.filter(
            return_date__isnull=True,
            due_date__lt=date.today()
        )
        serializer = self.get_serializer(overdue_books, many=True)
        return Response(serializer.data)

class FineViewSet(viewsets.ModelViewSet):
    queryset = Fine.objects.all()
    serializer_class = FineSerializer



def home(request):
    return render(request, 'base.html')

def index(request):
    data = {
        "books_count": Book.objects.count(),
        "members_count": Member.objects.count(),
        "issued_count": IssuedBook.objects.count(),
        "fine_count": Fine.objects.count(),
    }
    return render(request, 'index.html', data)


def books(request):
    return render(request, 'book.html')

def categories(request):
    return render(request, 'category.html')

def fines(request):
    return render(request, 'fine.html')

def issued_books(request):
    return render(request, 'issuedBook.html')

def members(request):
    return render(request, 'member.html')

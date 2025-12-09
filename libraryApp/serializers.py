from rest_framework import serializers
from .models import Category , Book , Member , Fine , IssuedBook
from datetime import date

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = '__all__'


class BookSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only = True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset = Category.objects.all(), source='category',write_only = True
    ) 

    class Meta:
        model = Book
        fields = ['id','title','author','isbn','category','category_id','publisher','quantity','added_on']

class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = '__all__'


class IssuedBookSerializer(serializers.ModelSerializer):
    member = MemberSerializer(read_only=True)
    member_id = serializers.PrimaryKeyRelatedField(
        queryset=Member.objects.all(), source='member', write_only=True
    )
    book = BookSerializer(read_only=True)
    book_id = serializers.PrimaryKeyRelatedField(
        queryset=Book.objects.all(), source='book', write_only=True
    )
    is_overdue = serializers.SerializerMethodField()

    class Meta:
        model = IssuedBook
        fields = [
            'id', 'member', 'member_id',
            'book', 'book_id',
            'issue_date', 'due_date', 'return_date',
            'is_overdue'
        ]

    def get_is_overdue(self, obj):
        if obj.return_date:
            return obj.return_date > obj.due_date
        return date.today() > obj.due_date

class FineSerializer(serializers.ModelSerializer):
    issued_book = IssuedBookSerializer(read_only = True)
    issued_book_id = serializers.PrimaryKeyRelatedField(
        queryset = IssuedBook.objects.all(),source ='issued_book' , write_only = True
    )

    class Meta:
        model = Fine
        fields = [
            'id','issued_book','issued_book_id','amount','paid','issued_on'
        ]
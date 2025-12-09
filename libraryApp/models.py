from django.db import models
from datetime import date

# Create your models here.

class Category(models.Model):
    name = models.CharField(max_length=100,unique=True)
    description = models.TextField(blank=True,null=True)

    def __str__(self):
        return self.name
    
class Book(models.Model):
    title = models.CharField(max_length=200)
    author = models.CharField(max_length=100)
    isbn = models.CharField(max_length=20,unique=True)
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, related_name='books')
    publisher = models.CharField(max_length=100,blank=True,null=True)
    quantity = models.PositiveIntegerField(default=1)
    added_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} by {self.author}"
    


class Member(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15,unique=True)
    address = models.TextField(blank=True,null=True)
    joined_on = models.DateField(auto_now_add=True)

    def __str__(self):
        return self.name
    
class IssuedBook(models.Model):
    member = models.ForeignKey(Member, on_delete=models.CASCADE, related_name='issued_books')
    book = models.ForeignKey(Book, on_delete=models.CASCADE, related_name='issued_instances')
    issue_date = models.DateField(default=date.today)  # ✅ safer
    due_date = models.DateField()
    return_date = models.DateField(blank=True, null=True)

    def __str__(self):
        return f"{self.book.title} issued to {self.member.name}"

    
    
class Fine(models.Model):
    issued_book = models.OneToOneField(IssuedBook, on_delete=models.CASCADE, related_name='fine')
    amount = models.DecimalField(max_digits=6, decimal_places=2)
    paid = models.BooleanField(default=False)
    issued_on = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Fine for {self.issued_book.book.title} - Rs.{self.amount}"

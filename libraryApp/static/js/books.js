// 📚 books.js — Complete CRUD (Fixed + Edit)

function getCSRFToken() {
  return document.querySelector('[name=csrfmiddlewaretoken]').value;
}

const booksUrl = "/api/books/";
const categoriesUrl = "/api/categories/";

const createBtn = document.getElementById("createBtn"); 
const refreshBtn = document.getElementById("refresh");
const bookList = document.getElementById("bookList");

// ✅ Load all books
async function loadBooks() {
  try {
    const response = await fetch(booksUrl);
    if (!response.ok) throw new Error("API failed");
    const books = await response.json();

    bookList.innerHTML = "";

    books.forEach((book) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${book.id}</td>
        <td>${book.title}</td>
        <td>${book.author}</td>
        <td>${book.isbn}</td>
        <td>${book.publisher}</td>
        <td>${book.quantity}</td>
        <td>${book.category ? book.category.name : "—"}</td>
        <td>
          <button class="btn btn-sm btn-warning me-2" onclick="editBook(${book.id})">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteBook(${book.id})">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      `;
      bookList.appendChild(row);
    });
  } catch (error) {
    console.error("Error loading books:", error);
    Swal.fire("Error", "Failed to load books.", "error");
  }
}


if (createBtn) {
  createBtn.addEventListener("click", async () => {
    try {
      const categoriesResponse = await fetch(categoriesUrl);
      const categories = await categoriesResponse.json();

      const options = categories
        .map(cat => `<option value="${cat.id}">${cat.name}</option>`)
        .join("");

      const { value: data } = await Swal.fire({
        title: "Add New Book",
        html: `
          <input id="swal-title" class="swal2-input" placeholder="Title">
          <input id="swal-author" class="swal2-input" placeholder="Author">
          <input id="swal-isbn" class="swal2-input" placeholder="ISBN">
          <input id="swal-publisher" class="swal2-input" placeholder="Publisher">
          <input id="swal-quantity" type="number" class="swal2-input" placeholder="Quantity">
          <select id="swal-category" class="swal2-select">
            <option value="">Select Category</option>
            ${options}
          </select>
        `,
        confirmButtonText: "Save",
        showCancelButton: true,
        preConfirm: () => {
          const title = document.getElementById("swal-title").value.trim();
          const author = document.getElementById("swal-author").value.trim();
          const isbn = document.getElementById("swal-isbn").value.trim();
          const publisher = document.getElementById("swal-publisher").value.trim();
          const quantity = document.getElementById("swal-quantity").value.trim();
          const category_id = document.getElementById("swal-category").value;

          if (!title || !author || !isbn || !publisher || !quantity || !category_id) {
            Swal.showValidationMessage("All fields are required");
            return false;
          }
          return { title, author, isbn, publisher, quantity, category_id };
        }
      });

      if (!data) return;

      const res = await fetch(booksUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": getCSRFToken(),
        },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        Swal.fire("Success", "Book added!", "success");
        loadBooks();
      } else {
        Swal.fire("Error", "Failed to add book.", "error");
      }
    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong.", "error");
    }
  });
}


async function editBook(id) {
  try {
    const response = await fetch(`${booksUrl}${id}/`);
    if (!response.ok) throw new Error("Failed to fetch book");
    const book = await response.json();

    const catResponse = await fetch(categoriesUrl);
    const categories = await catResponse.json();

    const options = categories
      .map(cat => `<option value="${cat.id}" ${book.category && book.category.id === cat.id ? "selected" : ""}>${cat.name}</option>`)
      .join("");

    const { value: data } = await Swal.fire({
      title: "Edit Book",
      html: `
        <input id="swal-title" class="swal2-input" placeholder="Title" value="${book.title}">
        <input id="swal-author" class="swal2-input" placeholder="Author" value="${book.author}">
        <input id="swal-isbn" class="swal2-input" placeholder="ISBN" value="${book.isbn}">
        <input id="swal-publisher" class="swal2-input" placeholder="Publisher" value="${book.publisher}">
        <input id="swal-quantity" type="number" class="swal2-input" placeholder="Quantity" value="${book.quantity}">
        <select id="swal-category" class="swal2-select">${options}</select>
      `,
      confirmButtonText: "Update",
      showCancelButton: true,
      preConfirm: () => {
        const title = document.getElementById("swal-title").value.trim();
        const author = document.getElementById("swal-author").value.trim();
        const isbn = document.getElementById("swal-isbn").value.trim();
        const publisher = document.getElementById("swal-publisher").value.trim();
        const quantity = document.getElementById("swal-quantity").value.trim();
        const category_id = document.getElementById("swal-category").value;

        if (!title || !author || !isbn || !publisher || !quantity || !category_id) {
          Swal.showValidationMessage("All fields are required");
          return false;
        }
        return { title, author, isbn, publisher, quantity, category_id };
      }
    });

    if (!data) return;

    const updateRes = await fetch(`${booksUrl}${id}/`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-CSRFToken": getCSRFToken(),
      },
      body: JSON.stringify(data),
    });

    if (updateRes.ok) {
      Swal.fire("Updated!", "Book updated successfully.", "success");
      loadBooks();
    } else {
      Swal.fire("Error", "Failed to update book.", "error");
    }
  } catch (error) {
    console.error("Error editing book:", error);
    Swal.fire("Error", "Something went wrong.", "error");
  }
}

// ✅ Delete Book
async function deleteBook(id) {
  const confirm = await Swal.fire({
    title: "Delete this book?",
    icon: "warning",
    showCancelButton: true,
  });
  if (!confirm.isConfirmed) return;

  const res = await fetch(`${booksUrl}${id}/`, {
    method: "DELETE",
    headers: { "X-CSRFToken": getCSRFToken() },
  });

  if (res.ok) {
    Swal.fire("Deleted!", "Book removed.", "success");
    loadBooks();
  } else {
    Swal.fire("Error", "Failed to delete book.", "error");
  }
}

// ✅ Global access for inline buttons
window.editBook = editBook;
window.deleteBook = deleteBook;

// ✅ Refresh
if (refreshBtn) refreshBtn.addEventListener("click", loadBooks);

// ✅ Load on page start
document.addEventListener("DOMContentLoaded", loadBooks);

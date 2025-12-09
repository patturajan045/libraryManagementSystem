(function () {
  const issuedUrl = "/api/issuedbooks/";
  const bookUrl = "/api/books/";
  const memberUrl = "/api/members/";

  const refreshIssued = document.getElementById("refreshIssued");
  const issuedList = document.getElementById("issuedList");
  const createIssued = document.getElementById("createIssued");

  // ✅ Get CSRF token from cookie
  function getCSRFToken() {
    const el = document.querySelector('[name=csrfmiddlewaretoken]');
    return el ? el.value : "";
  }


  // -----------------------------
  // Load issued books
  // -----------------------------
  async function loadIssuedBooks() {
    try {
      const res = await fetch(issuedUrl);
      if (!res.ok) throw new Error("Failed to fetch issued books");
      const issuedBooks = await res.json();
      issuedList.innerHTML = "";

      issuedBooks.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${item.id}</td>
          <td>${item.member?.name || "—"}</td>
          <td>${item.book?.title || "—"}</td>
          <td>${item.issue_date}</td>
          <td>${item.due_date}</td>
          <td>${item.return_date || "Not Returned"}</td>
          <td class="${item.is_overdue ? 'text-danger' : 'text-success'}">
            ${item.is_overdue ? "Overdue" : "On Time"}
          </td>
          <td>
            <button class="btn btn-sm btn-warning me-2" onclick="editIssued(${item.id})">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-sm btn-danger" onclick="deleteIssued(${item.id})">
              <i class="bi bi-trash"></i>
            </button>
          </td>`;
        issuedList.appendChild(row);
      });
    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Could not load issued books", "error");
    }
  }

  // -----------------------------
  // Create issued book
  // -----------------------------
  async function createIssuedBook() {
    try {
      const [membersRes, booksRes] = await Promise.all([
        fetch(memberUrl),
        fetch(bookUrl)
      ]);

      if (!membersRes.ok || !booksRes.ok) throw new Error("Failed to fetch members or books");

      const [members, books] = await Promise.all([
        membersRes.json(),
        booksRes.json()
      ]);

      const memberOptions = members.map(m => `<option value="${m.id}">${m.name}</option>`).join("");
      const bookOptions = books.map(b => `<option value="${b.id}">${b.title}</option>`).join("");

      const { value: formData } = await Swal.fire({
        title: "Issue a Book",
        html: `
          <select id="swal-member" class="swal2-select">
            <option value="">Select Member</option>${memberOptions}
          </select>
          <select id="swal-book" class="swal2-select">
            <option value="">Select Book</option>${bookOptions}
          </select>
          <input id="swal-due" type="date" class="swal2-input" placeholder="Due Date">
        `,
        focusConfirm: false,
        confirmButtonText: "Issue Book",
        showCancelButton: true,
        preConfirm: () => {
          const member = document.getElementById("swal-member").value;
          const book = document.getElementById("swal-book").value;
          const due = document.getElementById("swal-due").value;

          if (!member || !book || !due) {
            Swal.showValidationMessage("⚠️ All fields are required!");
            return false;
          }

          return { member_id: member, book_id: book, due_date: due };
        }
      });

      if (!formData) return;

      const res = await fetch(issuedUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        Swal.fire("✅ Book Issued!", "The book has been successfully issued.", "success");
        loadIssuedBooks();
      } else {
        const errData = await res.json().catch(() => ({}));
        Swal.fire("Error", errData.detail || "Failed to issue book", "error");
      }

    } catch (error) {
      console.error(error);
      Swal.fire("Error", "Something went wrong. Please try again.", "error");
    }
  }

  // -----------------------------
  // Edit issued book
  // -----------------------------
  async function editIssued(id) {
    try {
      const res = await fetch(`${issuedUrl}${id}/`);
      if (!res.ok) throw new Error("Failed to fetch issued book");
      const bookData = await res.json();

      const [members, books] = await Promise.all([
        (await fetch(memberUrl)).json(),
        (await fetch(bookUrl)).json()
      ]);

      const memberOptions = members.map(m => `<option value="${m.id}" ${bookData.member?.id === m.id ? "selected" : ""}>${m.name}</option>`).join("");
      const bookOptions = books.map(b => `<option value="${b.id}" ${bookData.book?.id === b.id ? "selected" : ""}>${b.title}</option>`).join("");

      const { value: data } = await Swal.fire({
        title: "Edit Issued Book",
        focusConfirm: false,
        html: `
          <select id="swal-member" class="swal2-select">
            <option value="">Select Member</option>${memberOptions}
          </select>
          <select id="swal-book" class="swal2-select">
            <option value="">Select Book</option>${bookOptions}
          </select>
          <input id="swal-due" type="date" class="swal2-input" value="${bookData.due_date}">
          <input id="swal-return" type="date" class="swal2-input" value="${bookData.return_date || ''}" placeholder="Return Date (Optional)">
        `,
        confirmButtonText: "Update",
        showCancelButton: true,
        preConfirm: () => {
          const member = document.getElementById("swal-member").value;
          const book = document.getElementById("swal-book").value;
          const due = document.getElementById("swal-due").value;
          const returned = document.getElementById("swal-return").value || null;

          if (!member || !book || !due) {
            Swal.showValidationMessage("Member, Book, and Due Date are required");
            return false;
          }

          return { member_id: member, book_id: book, due_date: due, return_date: returned };
        }
      });

      if (!data) return;

      const updateRes = await fetch(`${issuedUrl}${id}/`, {
        method: "PATCH", // partial update
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": getCSRFToken()
        },
        body: JSON.stringify(data)
      });

      if (updateRes.ok) {
        Swal.fire("Success", "Issued book updated!", "success");
        loadIssuedBooks();
      } else {
        const errData = await updateRes.json().catch(() => ({}));
        Swal.fire("Error", errData.detail || "Failed to update issued book", "error");
      }

    } catch (err) {
      console.error(err);
      Swal.fire("Error", "Something went wrong", "error");
    }
  }

  // -----------------------------
  // Delete issued book
  // -----------------------------
  async function deleteIssued(id) {
    const confirm = await Swal.fire({
      title: "Delete this issued book?",
      icon: "warning",
      showCancelButton: true
    });

    if (!confirm.isConfirmed) return;

    const res = await fetch(`${issuedUrl}${id}/`, {
      method: "DELETE",
      headers: { "X-CSRFToken": getCSRFToken() }
    });

    if (res.ok) {
      Swal.fire("Deleted!", "Issued book removed.", "success");
      loadIssuedBooks();
    } else {
      const errText = await res.text();
      console.error("Error response:", res.status, errText);
      Swal.fire("Error", `Failed to delete issued book. (${res.status})`, "error");
    }
  }

  // -----------------------------
  // Global bindings
  // -----------------------------
  window.editIssued = editIssued;
  window.deleteIssued = deleteIssued;

  if (createIssued) createIssued.addEventListener("click", createIssuedBook);
  if (refreshIssued) refreshIssued.addEventListener("click", loadIssuedBooks);

  document.addEventListener("DOMContentLoaded", loadIssuedBooks);
})();

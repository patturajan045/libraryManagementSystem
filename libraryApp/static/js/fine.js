(function () {
    const fineUrl = "/api/fines/";

    const issuedUrl = "/api/issuedbooks/";

    const refreshFine = document.getElementById("refreshFine");

    const fineList = document.getElementById("fineList");

    const createFine = document.getElementById("createFine");

    function getCSRFToken() {
        const name = "csrftoken";
        let cookieValue = null;
        if (document.cookie && document.cookie !== "") {
            const cookies = document.cookie.split(";");
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.startsWith(name + "=")) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }


    async function loadFines() {

        try {
            const res = await fetch(fineUrl);
            if (!res.ok) throw new Error("Failed to Fetch Fines");
            const fines = await res.json();
            fineList.innerHTML = "";

            fines.forEach(f => {

                const row = document.createElement('tr');
                row.innerHTML = `
                <td>${f.id}</td>
                    <td>${f.issued_book?.book?.title || "—"}</td>
                    <td>${f.issued_book?.member?.name || "—"}</td>
                    <td>${parseFloat(f.amount).toFixed(2)}</td>
                    <td>${f.paid ? "Yes" : "No"}</td>
                    <td>${new Date(f.issued_on).toLocaleString()}</td>
                    <td>
                        <button class="btn btn-sm btn-warning me-2" onclick="editFine(${f.id})">
                        <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="deleteFine(${f.id})">
                        <i class="bi bi-trash"></i>
                        </button>
                    </td>`;
                fineList.appendChild(row);
            });

        } catch (err) {

            Swal.fire("Error", "Could not load fines", "error");

        }
    }

    async function createFineBook() {

        try {
            const issuedBooksRes = await fetch(issuedUrl);

            const issuedBooks = await issuedBooksRes.json();

            const issuedOptions = issuedBooks.map(ib => `
                <option value="${ib.id}">${ib.book?.title || "—"} (${ib.member?.name || "—"})</option>`).join("");

            const { value: formData } = await Swal.fire({

                title: "Add Fine",
                html: `
                        <select id="swal-issued" class="swal2-select">
                    <option value="">Select Issued Book</option>${issuedOptions}
                </select>
                <input id="swal-amount" type="number" class="swal2-input" placeholder="Amount">
                <select id="swal-paid" class="swal2-select">
                    <option value="false" selected>No</option>
                    <option value="true">Yes</option>
                </select>`,
                focusConfirm: false,
                confirmButtonText: "Save",
                showCancelButton: true,
                preConfirm: () => {
                    const issued_book = document.getElementById("swal-issued").value;
                    const amount = document.getElementById("swal-amount").value;
                    const paid = document.getElementById("swal-paid").value === "true";

                    if (!issued_book || !amount) {
                        Swal.showValidationMessage("⚠️ All fields are required!");
                        return false;
                    }

                    return { issued_book_id: issued_book, amount: amount, paid: paid };
                }
            });

            if (!formData) return;

            const res = await fetch(fineUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()

                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                Swal.fire("Success", "Fine Added Successfully ", "success");
                loadFines();
            }

            else {
                const errData = await res.json().catch(() => ({}));

                Swal.fire("Error", errData.detail || "Failed to add Fine", "error")
            }
        } catch (err) {

            console.error(err);
            Swal.fire("Error", "Something went wrong", "error");

        }

    }



    async function editFine(id) {
        try {
            const res = await fetch(`${fineUrl}${id}/`);

            const fine = await res.json();

            const issuedBookRes = await fetch(issuedUrl);

            const issuedBooks = await issuedBookRes.json();

            const issuedOptions = issuedBooks.map(ib =>
                ` <option value = "${ib.id}" ${fine.issued_book?.id === ib.id ? "Selected" : ""}>${ib.book?.title || "—"} (${ib.member?.name || "—"})</option>`).join("");


            const { value: data } = await Swal.fire({
                title: "Edit-Fine",
                html: `
                 <select id="swal-issued" class="swal2-select">
                    <option value="">Select Issued Book</option>${issuedOptions}
                </select>
                <input id="swal-amount" type="number" class="swal2-input" value="${fine.amount}">
                <select id="swal-paid" class="swal2-select">
                    <option value="false" ${!fine.paid ? "selected" : ""}>No</option>
                    <option value="true" ${fine.paid ? "selected" : ""}>Yes</option>
                </select>
                `,
                confirmButtonText: "Update",
                showCancelButton: true,
                preConfirm: () => {
                    const issued_book = document.getElementById("swal-issued");

                    const amount = document.getElementById("swal-amount");

                    const paid = document.getElementById("swal-paid");

                    if (!issued_book || !amount) {
                        Swal.showValidationMessage("⚠️ All fields are required!");
                        return false;
                    }

                    return {
                        issued_book_id: issued_book.value,
                        amount: amount.value,
                        paid: paid.value === "true"
                    };  
                }


            });

            if (!data) return;

            const updateFine = await fetch(`${fineUrl}${id}/`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    "X-CSRFToken": getCSRFToken()
                },
                body: JSON.stringify(data)
            });

            if (updateFine.ok) {
                Swal.fire("Success", "Fine updated!", "success");
                loadFines();
            } else {
                const errData = await updateFine.json().catch(() => ({}));
                Swal.fire("Error", errData.detail || "Failed To Update Date", "Error");
            }

        } catch (err) {

            console.error(err);
            Swal.fire("Error", "Something went wrong", "error");



        }

    }


    async function deleteFine(id) {

        const confirm = await Swal.fire({
            title: "Are U Sure Want to Delete the Data",
            icon: "warning",
            showCancelButton: true
        });

        if (!confirm.isConfirmed) return;

        const res = await fetch(`${fineUrl}${id}/`, {
            method: "DELETE",
            headers: { "X-CSRFToken": getCSRFToken() }
        });

        if (res.ok) {
            Swal.fire("Deleted !", "Your Data Was Deleted", "success")
            loadFines();
        } else {
            const errText = await res.text();
            console.error("Error response:", res.status, errText);
            Swal.fire("Error", `Failed to delete fine. (${res.status})`, "error");




        }

    }

    window.editFine = editFine;
    window.deleteFine = deleteFine;

    if (createFine) createFine.addEventListener("click", createFineBook);
    if (refreshFine) refreshFine.addEventListener("click", loadFines);

    document.addEventListener("DOMContentLoaded", loadFines);

})
    ();

function getCSRFToken() {
    const el = document.querySelector('[name=csrfmiddlewaretoken]');
    return el ? el.value : "";
}

const MemberUrl = "/api/members";

const RefreshMemeberBtn = document.getElementById("RefreshMemeberBtn");
const CreateMemberBtn = document.getElementById("CreateMemberBtn");
const MemberList = document.getElementById("MemberList");

async function loadMembers() {
    try {
        const response = await fetch(MemberUrl);
        if (!response.ok) throw new Error("API FAILED");
        const members = await response.json();

        MemberList.innerHTML = "";

        members.forEach((member) => {
            const row = document.createElement("tr");
            row.innerHTML = `
        <td>${member.name}</td>
        <td>${member.email}</td>
        <td>${member.phone}</td>
        <td>${member.address || ""}</td>
        <td>${member.joined_on}</td>
        <td>
          <button class="btn btn-sm btn-warning me-2" onclick="editMember(${member.id})">
            <i class="bi bi-pencil"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteMember(${member.id})">
            <i class="bi bi-trash"></i>
          </button>
        </td>
      `;
            MemberList.appendChild(row);
        });

    } catch (error) {
        console.error("Error loading members:", error);
        Swal.fire("Error", "Failed to load members.", "error");
    }
}

if (RefreshMemeberBtn) {
    RefreshMemeberBtn.addEventListener("click", loadMembers);
} else {
    console.warn("Refresh button (id=RefreshMemeber) not found in DOM.");
}
if (CreateMemberBtn) {
    CreateMemberBtn.addEventListener("click", createMember);
}



async function createMember() {
    const { value: formValues } = await Swal.fire(
        {
            title: "Add New Member ",
            html: `
            <input id="swal-name" class="swal2-input" placeholder="Name">
            <input id="swal-email" class="swal2-input" placeholder="Email">
            <input id="swal-phone" class="swal2-input" placeholder="Phone">
            <input id="swal-address" class="swal2-input" placeholder="Address">
            `,
            focusConfirm: false,
            preConfirm: () => {
                return {
                    name: document.getElementById("swal-name").value,
                    email: document.getElementById("swal-email").value,
                    phone: document.getElementById("swal-phone").value,
                    address: document.getElementById("swal-address").value,
                };

            },
        })

    if (!formValues || !formValues.name || !formValues.email) return;

    try {
        const response = await fetch(`/api/members/`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCSRFToken(),
            },
            body: JSON.stringify(formValues),

        });

        if (!response.ok) throw new Error("Failed To create member");

        Swal.fire("Success", "Member Addedd Successfully", "success")

        loadMembers();

    } catch (error) {
        Swal.fire("Error", "Failed to add member.", "error");

    }

}

async function editMember(id) {
    try {
        // 🔹 First, fetch existing member details to prefill form
        const res = await fetch(`${MemberUrl}/${id}/`);
        if (!res.ok) throw new Error("Failed to fetch member");
        const member = await res.json();

        // 🔹 Show editable form with existing values
        const { value: formValues } = await Swal.fire({
            title: "Edit Member",
            html: `
                <input id="swal-name" class="swal2-input" value="${member.name}" placeholder="Name">
                <input id="swal-email" class="swal2-input" value="${member.email}" placeholder="Email">
                <input id="swal-phone" class="swal2-input" value="${member.phone}" placeholder="Phone">
                <input id="swal-address" class="swal2-input" value="${member.address || ''}" placeholder="Address">
            `,
            focusConfirm: false,
            preConfirm: () => ({
                name: document.getElementById("swal-name").value,
                email: document.getElementById("swal-email").value,
                phone: document.getElementById("swal-phone").value,
                address: document.getElementById("swal-address").value,
            }),
        });

        if (!formValues) return;

        // 🔹 Send update request
        const response = await fetch(`${MemberUrl}/${id}/`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCSRFToken(),
            },
            body: JSON.stringify(formValues),
        });

        if (!response.ok) throw new Error("Failed to update member");

        Swal.fire("Updated", "Member details updated successfully.", "success");
        loadMembers(); // refresh list

    } catch (error) {
        console.error("Error editing member:", error);
        Swal.fire("Error", "Failed to update member.", "error");
    }
}

async function deleteMember(id) {
    const result = await Swal.fire({
        title: "Are You Sure ?",
        text: "This Member Will Be Permenently Delelted",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes,Delete it !",
        cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {

        const response = await fetch(`${MemberUrl}/${id}/`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCSRFToken(),
            },
            
        });

        if (!response.ok) throw new Error("Failed To delete Menber")

        Swal.fire("Deleted!", "Member has Been removed..", "success")

        loadMembers();

    } catch (error) {
        console.error("Error editing member:", error)
        Swal.fire("Error", "Failed to delete member.", "error")
    }
}

document.addEventListener("DOMContentLoaded", loadMembers);


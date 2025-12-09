const categoryContainer = document.getElementById('categoryContainer')
const refreshBtn = document.getElementById('refreshBtn')
const createBtn = document.getElementById('createBtn')

// CSRF helper for Django
function getCSRFToken() {
    const tokenInput = document.querySelector('[name=csrfmiddlewaretoken]')
    return tokenInput ? tokenInput.value : ''
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div')
    div.textContent = text
    return div.innerHTML
}

// Load categories (Read)
async function loadCategories() {
    categoryContainer.innerHTML = `
        <div class="col-12 text-center py-5">
            <div class="spinner-border" style="width:3rem;height:3rem" role="status">
                <span class="visually-hidden">Loading...</span>
            </div>
            <p class="mt-3 text-muted">Loading categories...</p>
        </div>
    `

    try {
        const response = await fetch('/api/categories/')
        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`)
        const data = await response.json()

        categoryContainer.innerHTML = ''
        if (data.length === 0) {
            categoryContainer.innerHTML = `
                <div class="col-12 text-center py-5 text-muted">
                    <i class="bi bi-folder-x fs-1"></i>
                    <h4 class="mt-2">No categories found</h4>
                    <p>There are no categories available at the moment.</p>
                </div>
            `
            return
        }

        data.forEach((category, index) => {
            const card = document.createElement('div')
            card.classList.add('col-md-6', 'col-lg-4', 'col-xl-3', 'mb-4')
            card.style.animationDelay = `${index * 0.1}s`

            card.innerHTML = `
                <div class="card h-100 category-card text-center">
                    <div class="mt-3">
                        <i class="bi bi-book-fill display-4 text-primary"></i>
                    </div>
                    <div class="card-body d-flex flex-column">
                        <h5 class="category-title mb-2 mt-3">${escapeHtml(category.name)}</h5>
                        <p class="flex-grow-1 mb-3">
                            ${category.description ? escapeHtml(category.description) : 'No description available.'}
                        </p>
                        <small class="text-muted mb-3">
                            <a href="/books" class="text-decoration-none text-muted d-flex align-items-center justify-content-center">
                                <i class="bi bi-grid-3x3-gap me-1"></i> Explore books
                            </a>
                        </small>
                        <div class="d-flex justify-content-end align-items-center mt-auto pt-2">
                            <div>
                                <button class="btn btn-sm btn-warning me-1 edit-btn">Edit</button>
                                <button class="btn btn-sm btn-danger delete-btn">Delete</button>
                            </div>
                        </div>
                    </div>
                </div>
            `
            categoryContainer.appendChild(card)

            // Attach event listeners
            const editBtn = card.querySelector('.edit-btn')
            const deleteBtn = card.querySelector('.delete-btn')

            editBtn.addEventListener('click', () => categoryModal({
                id: category.id,
                currentName: category.name,
                currentDesc: category.description
            }))

            deleteBtn.addEventListener('click', () => deleteCategoryModal(category.id))
        })
    } catch (error) {
        console.error('Error loading categories:', error)
        categoryContainer.innerHTML = `
            <div class="col-12">
                <div class="alert alert-danger text-center py-4">
                    <i class="bi bi-exclamation-triangle-fill me-2"></i>
                    <strong>Failed to load categories</strong>
                    <p class="mb-0 mt-2">Please check your connection and try again.</p>
                </div>
            </div>
        `
    }
}

// Create/Update category using SweetAlert modal
async function categoryModal({ id = null, currentName = '', currentDesc = '' } = {}) {
    const { value: formValues } = await Swal.fire({
        title: id ? 'Update Category' : 'Create Category',
        html:
            `<input id="swal-name" class="swal2-input" placeholder="Category Name" value="${escapeHtml(currentName)}">` +
            `<textarea id="swal-desc" class="swal2-textarea" placeholder="Description">${escapeHtml(currentDesc)}</textarea>`,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: id ? 'Update' : 'Create',
        preConfirm: () => {
            const name = document.getElementById('swal-name').value.trim()
            const description = document.getElementById('swal-desc').value.trim()
            if (!name) Swal.showValidationMessage('Category name is required')
            return { name, description }
        }
    })

    if (!formValues) return

    if (id) {
        updateCategory(id, formValues.name, formValues.description)
    } else {
        createCategory(formValues.name, formValues.description)
    }
}

// Delete category using SweetAlert confirmation
async function deleteCategoryModal(id) {
    const result = await Swal.fire({
        title: 'Are you sure?',
        text: "This action cannot be undone.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel'
    })

    if (result.isConfirmed) {
        deleteCategory(id)
        Swal.fire('Deleted!', 'The category has been deleted.', 'success')
    }
}

// Create category (POST)
async function createCategory(name, description) {
    try {
        const response = await fetch('/api/categories/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify({ name, description })
        })
        if (!response.ok) throw new Error('Failed to create category')
        await response.json()
        loadCategories()
    } catch (error) {
        console.error(error)
        Swal.fire('Error', 'Error creating category', 'error')
    }
}

// Update category (PATCH)
async function updateCategory(id, name, description) {
    try {
        const response = await fetch(`/api/categories/${id}/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCSRFToken()
            },
            body: JSON.stringify({ name, description })
        })
        if (!response.ok) throw new Error('Failed to update category')
        await response.json()
        loadCategories()
    } catch (error) {
        console.error(error)
        Swal.fire('Error', 'Error updating category', 'error')
    }
}

// Delete category (DELETE)
async function deleteCategory(id) {
    try {
        const response = await fetch(`/api/categories/${id}/`, {
            method: 'DELETE',
            headers: { 'X-CSRFToken': getCSRFToken() }
        })
        if (!response.ok) throw new Error('Failed to delete category')
        loadCategories()
    } catch (error) {
        console.error(error)
        Swal.fire('Error', 'Error deleting category', 'error')
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', loadCategories)
if (refreshBtn) refreshBtn.addEventListener('click', loadCategories)
if (createBtn) createBtn.addEventListener('click', () => categoryModal())

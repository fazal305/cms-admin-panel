function renderCategoryOptions(excludedId) {
    const workspace = loadWorkspace();

    const options = workspace.categories
        .filter((category) => category.id !== excludedId)
        .map((category) => `
      <option value="${category.id}">${escapeHtml(category.name)}</option>
    `).join("");

    $("#categoryParent").html(`
    <option value="">No parent</option>
    ${options}
  `);
}

function getCategoryName(workspace, categoryId) {
    const category = workspace.categories.find((item) => item.id === categoryId);
    return category ? category.name : "Root";
}

function getCategoryDepth(workspace, category) {
    let depth = 0;
    let current = category;

    while (current && current.parentId) {
        depth += 1;
        current = workspace.categories.find((item) => item.id === current.parentId);
    }

    return depth;
}

function filterCategories() {
    const workspace = loadWorkspace();
    const search = $("#categorySearch").val().toLowerCase().trim();
    const status = $("#categoryStatusFilter").val();

    return workspace.categories.filter((category) => {
        const matchesSearch = !search ||
            category.name.toLowerCase().includes(search) ||
            category.slug.toLowerCase().includes(search);

        const matchesStatus = !status || category.status === status;

        return matchesSearch && matchesStatus;
    });
}

function renderCategories() {
    const workspace = loadWorkspace();
    const categories = filterCategories();

    if (!categories.length) {
        $("#categoriesTable").html(renderEmptyState("No categories match the current filters."));
        return;
    }

    $("#categoriesTable").html(`
    <table class="table table-hover align-middle">
      <thead>
        <tr>
          <th>Name</th>
          <th>Slug</th>
          <th>Parent</th>
          <th>Status</th>
          <th>Created</th>
          <th class="text-end">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${categories.map((category) => {
        const depth = getCategoryDepth(workspace, category);
        const prefix = depth ? `${"&nbsp;".repeat(depth * 4)}↳ ` : "";

        return `
            <tr>
              <td><strong>${prefix}${escapeHtml(category.name)}</strong></td>
              <td><code>${escapeHtml(category.slug)}</code></td>
              <td>${escapeHtml(getCategoryName(workspace, category.parentId))}</td>
              <td><span class="badge-status badge-${category.status.toLowerCase()}">${escapeHtml(category.status)}</span></td>
              <td>${escapeHtml(formatDate(category.createdAt))}</td>
              <td>
                <div class="action-row justify-content-end">
                  <button class="btn btn-sm btn-soft" type="button" onclick="editCategory('${category.id}')">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" type="button" onclick="deleteCategory('${category.id}')">Delete</button>
                </div>
              </td>
            </tr>
          `;
    }).join("")}
      </tbody>
    </table>
  `);
}

function generateCategorySlug() {
    const currentSlug = $("#categorySlug").val().trim();

    if (!currentSlug || $("#categorySlug").data("auto") === true) {
        $("#categorySlug").val(slugify($("#categoryName").val()));
        $("#categorySlug").data("auto", true);
    }
}

function createCategory() {
    const workspace = loadWorkspace();
    const id = $("#categoryId").val();
    const name = $("#categoryName").val().trim();
    const slug = slugify($("#categorySlug").val());
    const parentId = $("#categoryParent").val();
    const status = $("#categoryStatus").val();

    if (!name || !slug || !status) {
        showStatus("Category name, slug, and status are required.", "warning");
        return;
    }

    if (id && parentId === id) {
        showStatus("A category cannot be its own parent.", "warning");
        return;
    }

    const slugOwner = workspace.categories.find((category) => category.slug === slug && category.id !== id);
    if (slugOwner) {
        showStatus("That slug is already used by another category.", "warning");
        return;
    }

    if (id) {
        const category = workspace.categories.find((item) => item.id === id);
        if (!category) return;

        category.name = name;
        category.slug = slug;
        category.parentId = parentId;
        category.status = status;

        saveWorkspace(workspace);
        addAuditLog("Categories", "Updated category", `Updated category ${name}`);
        showStatus("Category updated successfully.", "success");
    } else {
        workspace.categories.unshift({
            id: generateId("category"),
            name,
            slug,
            parentId,
            status,
            createdAt: getTodayDate()
        });

        saveWorkspace(workspace);
        addAuditLog("Categories", "Created category", `Created category ${name}`);
        showStatus("Category created successfully.", "success");
    }

    resetCategoryForm();
    renderCategoryOptions();
    renderCategories();
}

function editCategory(id) {
    const workspace = loadWorkspace();
    const category = workspace.categories.find((item) => item.id === id);

    if (!category) return;

    $("#categoryFormTitle").text("Edit Category");
    $("#categoryId").val(category.id);
    $("#categoryName").val(category.name);
    $("#categorySlug").val(category.slug).data("auto", false);
    renderCategoryOptions(category.id);
    $("#categoryParent").val(category.parentId);
    $("#categoryStatus").val(category.status);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteCategory(id) {
    const workspace = loadWorkspace();
    const category = workspace.categories.find((item) => item.id === id);

    if (!category) return;

    if (!confirm(`Delete ${category.name}? Child categories will move to root.`)) {
        return;
    }

    workspace.categories = workspace.categories
        .filter((item) => item.id !== id)
        .map((item) => ({
            ...item,
            parentId: item.parentId === id ? "" : item.parentId
        }));

    saveWorkspace(workspace);
    addAuditLog("Categories", "Deleted category", `Deleted category ${category.name}`);
    showStatus("Category deleted successfully.", "success");
    renderCategoryOptions();
    renderCategories();
}

function resetCategoryForm() {
    $("#categoryFormTitle").text("Add Category");
    $("#categoryForm")[0].reset();
    $("#categoryId").val("");
    $("#categorySlug").data("auto", true);
    renderCategoryOptions();
    $("#categoryStatus").val("Active");
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("categories"));
    setActiveNav();
    renderCategoryOptions();
    renderCategories();

    $("#categoryForm").on("submit", function (event) {
        event.preventDefault();
        createCategory();
    });

    $("#categoryName").on("input", generateCategorySlug);

    $("#categorySlug").on("input", function () {
        $(this).data("auto", false);
    });

    $("#categorySearch, #categoryStatusFilter").on("input change", renderCategories);

    $("#clearCategoryFilters").on("click", function () {
        $("#categorySearch").val("");
        $("#categoryStatusFilter").val("");
        renderCategories();
    });

    $("#resetCategoryForm").on("click", resetCategoryForm);
});
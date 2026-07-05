function renderPermissionChecklist(selectedPermissions) {
    const selected = selectedPermissions || [];

    $("#permissionChecklist").html(
        permissionsCatalog.map((permission) => `
      <label class="form-check mb-2">
        <input
          class="form-check-input role-permission"
          type="checkbox"
          value="${permission.id}"
          ${selected.includes(permission.id) ? "checked" : ""}
        >
        <span class="form-check-label">${escapeHtml(permission.label)}</span>
      </label>
    `).join("")
    );
}

function getRoleUsageCount(roleId) {
    const workspace = loadWorkspace();
    return workspace.users.filter((user) => user.roleId === roleId).length;
}

function renderRoles() {
    const workspace = loadWorkspace();

    if (!workspace.roles.length) {
        $("#rolesList").html(renderEmptyState("No roles have been created yet."));
        return;
    }

    $("#rolesList").html(
        workspace.roles.map((role) => {
            const usageCount = getRoleUsageCount(role.id);
            const permissionLabels = role.permissions.map((permissionId) => {
                const permission = permissionsCatalog.find((item) => item.id === permissionId);
                return permission ? permission.label : permissionId;
            });

            return `
        <div class="col-12 col-xl-6">
          <article class="role-card h-100">
            <div class="d-flex align-items-start justify-content-between gap-3 mb-2">
              <div>
                <h3 class="h5 mb-1">${escapeHtml(role.name)}</h3>
                <div class="audit-meta">${usageCount} assigned user${usageCount === 1 ? "" : "s"}</div>
              </div>
              <span class="badge-status badge-info">${role.permissions.length} permissions</span>
            </div>

            <p class="metric-note">${escapeHtml(role.description)}</p>

            <div class="mb-3">
              ${permissionLabels.map((label) => `
                <span class="permission-badge">${escapeHtml(label)}</span>
              `).join("")}
            </div>

            <div class="action-row">
              <button class="btn btn-sm btn-soft" type="button" onclick="editRole('${role.id}')">Edit</button>
              <button class="btn btn-sm btn-outline-danger" type="button" onclick="deleteRole('${role.id}')">Delete</button>
            </div>
          </article>
        </div>
      `;
        }).join("")
    );
}

function createRole() {
    const workspace = loadWorkspace();
    const id = $("#roleId").val();
    const name = $("#roleName").val().trim();
    const description = $("#roleDescription").val().trim();
    const permissions = $(".role-permission:checked").map(function () {
        return $(this).val();
    }).get();

    if (!name || !description) {
        showStatus("Role name and description are required.", "warning");
        return;
    }

    if (!permissions.length) {
        showStatus("Select at least one permission.", "warning");
        return;
    }

    if (id) {
        const role = workspace.roles.find((item) => item.id === id);
        if (!role) return;

        role.name = name;
        role.description = description;
        role.permissions = permissions;

        saveWorkspace(workspace);
        addAuditLog("Roles", "Updated role", `Updated role ${name}`);
        showStatus("Role updated successfully.", "success");
    } else {
        workspace.roles.unshift({
            id: generateId("role"),
            name,
            description,
            permissions,
            createdAt: getTodayDate()
        });

        saveWorkspace(workspace);
        addAuditLog("Roles", "Created role", `Created role ${name}`);
        showStatus("Role created successfully.", "success");
    }

    resetRoleForm();
    renderRoles();
}

function editRole(id) {
    const workspace = loadWorkspace();
    const role = workspace.roles.find((item) => item.id === id);

    if (!role) return;

    $("#roleFormTitle").text("Edit Role");
    $("#roleId").val(role.id);
    $("#roleName").val(role.name);
    $("#roleDescription").val(role.description);
    renderPermissionChecklist(role.permissions);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteRole(id) {
    const workspace = loadWorkspace();
    const role = workspace.roles.find((item) => item.id === id);

    if (!role) return;

    const usageCount = getRoleUsageCount(id);

    if (usageCount > 0) {
        showStatus(`Cannot delete ${role.name}. It is assigned to ${usageCount} user${usageCount === 1 ? "" : "s"}.`, "warning");
        return;
    }

    if (!confirm(`Delete role ${role.name}?`)) {
        return;
    }

    workspace.roles = workspace.roles.filter((item) => item.id !== id);

    if (workspace.settings.defaultRoleId === id) {
        workspace.settings.defaultRoleId = workspace.roles[0] ? workspace.roles[0].id : "";
    }

    saveWorkspace(workspace);
    addAuditLog("Roles", "Deleted role", `Deleted role ${role.name}`);
    showStatus("Role deleted successfully.", "success");
    renderRoles();
}

function resetRoleForm() {
    $("#roleFormTitle").text("Add Role");
    $("#roleForm")[0].reset();
    $("#roleId").val("");
    renderPermissionChecklist([]);
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("roles"));
    setActiveNav();
    renderPermissionChecklist([]);
    renderRoles();

    $("#roleForm").on("submit", function (event) {
        event.preventDefault();
        createRole();
    });

    $("#resetRoleForm").on("click", resetRoleForm);
});
function loadUserFormOptions() {
    const workspace = loadWorkspace();

    const roleOptions = workspace.roles.map((role) => `
    <option value="${role.id}">${escapeHtml(role.name)}</option>
  `).join("");

    $("#userRole").html(roleOptions);
    $("#roleFilter").html(`
    <option value="">All roles</option>
    ${roleOptions}
  `);

    if (!$("#userRole").val() && workspace.settings.defaultRoleId) {
        $("#userRole").val(workspace.settings.defaultRoleId);
    }
}

function filterUsers() {
    const workspace = loadWorkspace();
    const search = $("#userSearch").val().toLowerCase().trim();
    const roleId = $("#roleFilter").val();
    const status = $("#statusFilter").val();

    return workspace.users.filter((user) => {
        const matchesSearch = !search ||
            user.name.toLowerCase().includes(search) ||
            user.email.toLowerCase().includes(search);

        const matchesRole = !roleId || user.roleId === roleId;
        const matchesStatus = !status || user.status === status;

        return matchesSearch && matchesRole && matchesStatus;
    });
}

function renderUsers() {
    const workspace = loadWorkspace();
    const users = filterUsers();

    if (!users.length) {
        $("#usersTable").html(renderEmptyState("No users match the current filters."));
        return;
    }

    $("#usersTable").html(`
    <table class="table table-hover align-middle">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Status</th>
          <th>Joined</th>
          <th class="text-end">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${users.map((user) => `
          <tr>
            <td><strong>${escapeHtml(user.name)}</strong></td>
            <td>${escapeHtml(user.email)}</td>
            <td>${escapeHtml(getRoleName(workspace, user.roleId))}</td>
            <td><span class="badge-status badge-${user.status.toLowerCase()}">${escapeHtml(user.status)}</span></td>
            <td>${escapeHtml(formatDate(user.joinedAt))}</td>
            <td>
              <div class="action-row justify-content-end">
                <button class="btn btn-sm btn-soft" type="button" onclick="editUser('${user.id}')">Edit</button>
                <button class="btn btn-sm btn-outline-danger" type="button" onclick="deleteUser('${user.id}')">Delete</button>
              </div>
            </td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  `);
}

function createUser() {
    const workspace = loadWorkspace();
    const id = $("#userId").val();
    const name = $("#userName").val().trim();
    const email = $("#userEmail").val().trim();
    const roleId = $("#userRole").val();
    const status = $("#userStatus").val();

    if (!name || !email || !roleId || !status) {
        showStatus("Complete all user fields before saving.", "warning");
        return;
    }

    if (id) {
        const user = workspace.users.find((item) => item.id === id);
        if (!user) return;

        user.name = name;
        user.email = email;
        user.roleId = roleId;
        user.status = status;

        saveWorkspace(workspace);
        addAuditLog("Users", "Updated user", `Updated user ${name}`);
        showStatus("User updated successfully.", "success");
    } else {
        workspace.users.unshift({
            id: generateId("user"),
            name,
            email,
            roleId,
            status,
            joinedAt: getTodayDate()
        });

        saveWorkspace(workspace);
        addAuditLog("Users", "Created user", `Created user ${name}`);
        showStatus("User created successfully.", "success");
    }

    resetUserForm();
    renderUsers();
}

function editUser(id) {
    const workspace = loadWorkspace();
    const user = workspace.users.find((item) => item.id === id);

    if (!user) return;

    $("#userFormTitle").text("Edit User");
    $("#userId").val(user.id);
    $("#userName").val(user.name);
    $("#userEmail").val(user.email);
    $("#userRole").val(user.roleId);
    $("#userStatus").val(user.status);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteUser(id) {
    const workspace = loadWorkspace();
    const user = workspace.users.find((item) => item.id === id);

    if (!user) return;

    if (!confirm(`Delete ${user.name}?`)) {
        return;
    }

    workspace.users = workspace.users.filter((item) => item.id !== id);
    saveWorkspace(workspace);
    addAuditLog("Users", "Deleted user", `Deleted user ${user.name}`);
    showStatus("User deleted successfully.", "success");
    renderUsers();
}

function resetUserForm() {
    $("#userFormTitle").text("Add User");
    $("#userForm")[0].reset();
    $("#userId").val("");

    const workspace = loadWorkspace();
    if (workspace.settings.defaultRoleId) {
        $("#userRole").val(workspace.settings.defaultRoleId);
    }
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("users"));
    setActiveNav();
    loadUserFormOptions();
    renderUsers();

    $("#userForm").on("submit", function (event) {
        event.preventDefault();
        createUser();
    });

    $("#userSearch, #roleFilter, #statusFilter").on("input change", renderUsers);

    $("#clearFilters").on("click", function () {
        $("#userSearch").val("");
        $("#roleFilter").val("");
        $("#statusFilter").val("");
        renderUsers();
    });

    $("#resetUserForm").on("click", resetUserForm);
});
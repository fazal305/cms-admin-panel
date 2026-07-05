function filterNotifications() {
    const workspace = loadWorkspace();
    const search = $("#notificationSearch").val().toLowerCase().trim();
    const status = $("#notificationStatusFilter").val();
    const type = $("#notificationTypeFilter").val();

    return workspace.notifications.filter((notification) => {
        const matchesSearch = !search ||
            notification.title.toLowerCase().includes(search) ||
            notification.message.toLowerCase().includes(search);

        const matchesStatus =
            !status ||
            (status === "read" && notification.isRead) ||
            (status === "unread" && !notification.isRead);

        const matchesType = !type || notification.type === type;

        return matchesSearch && matchesStatus && matchesType;
    });
}

function notificationBadgeType(type) {
    const map = {
        Info: "info",
        Warning: "warning",
        Success: "success",
        Error: "error"
    };

    return map[type] || "info";
}

function renderNotifications() {
    const notifications = filterNotifications();

    if (!notifications.length) {
        $("#notificationsList").html(renderEmptyState("No notifications match the current filters."));
        return;
    }

    $("#notificationsList").html(
        notifications.map((notification) => `
      <article class="notification-card">
        <div class="d-flex align-items-start justify-content-between gap-3 mb-2">
          <div>
            <h2 class="h5 mb-1">${escapeHtml(notification.title)}</h2>
            <div class="audit-meta">${escapeHtml(formatDate(notification.createdAt))}</div>
          </div>
          <div class="d-flex flex-wrap gap-2 justify-content-end">
            <span class="badge-status badge-${notificationBadgeType(notification.type)}">${escapeHtml(notification.type)}</span>
            <span class="badge-status ${notification.isRead ? "badge-read" : "badge-unread"}">
              ${notification.isRead ? "Read" : "Unread"}
            </span>
          </div>
        </div>

        <p class="metric-note">${escapeHtml(notification.message)}</p>

        <div class="action-row">
          <button class="btn btn-sm btn-soft" type="button" onclick="toggleNotificationRead('${notification.id}')">
            Mark ${notification.isRead ? "Unread" : "Read"}
          </button>
          <button class="btn btn-sm btn-soft" type="button" onclick="editNotification('${notification.id}')">Edit</button>
          <button class="btn btn-sm btn-outline-danger" type="button" onclick="deleteNotification('${notification.id}')">Delete</button>
        </div>
      </article>
    `).join("")
    );
}

function createNotification() {
    const workspace = loadWorkspace();
    const id = $("#notificationId").val();
    const title = $("#notificationTitle").val().trim();
    const message = $("#notificationMessage").val().trim();
    const type = $("#notificationType").val();
    const isRead = $("#notificationRead").is(":checked");

    if (!title || !message || !type) {
        showStatus("Notification title, message, and type are required.", "warning");
        return;
    }

    if (id) {
        const notification = workspace.notifications.find((item) => item.id === id);
        if (!notification) return;

        notification.title = title;
        notification.message = message;
        notification.type = type;
        notification.isRead = isRead;

        saveWorkspace(workspace);
        addAuditLog("Notifications", "Updated notification", `Updated notification ${title}`);
        showStatus("Notification updated successfully.", "success");
    } else {
        workspace.notifications.unshift({
            id: generateId("notification"),
            title,
            message,
            type,
            isRead,
            createdAt: getTodayDate()
        });

        saveWorkspace(workspace);
        addAuditLog("Notifications", "Created notification", `Created notification ${title}`);
        showStatus("Notification created successfully.", "success");
    }

    resetNotificationForm();
    renderNotifications();
}

function editNotification(id) {
    const workspace = loadWorkspace();
    const notification = workspace.notifications.find((item) => item.id === id);

    if (!notification) return;

    $("#notificationFormTitle").text("Edit Notification");
    $("#notificationId").val(notification.id);
    $("#notificationTitle").val(notification.title);
    $("#notificationMessage").val(notification.message);
    $("#notificationType").val(notification.type);
    $("#notificationRead").prop("checked", notification.isRead);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteNotification(id) {
    const workspace = loadWorkspace();
    const notification = workspace.notifications.find((item) => item.id === id);

    if (!notification) return;

    if (!confirm(`Delete notification "${notification.title}"?`)) {
        return;
    }

    workspace.notifications = workspace.notifications.filter((item) => item.id !== id);
    saveWorkspace(workspace);
    addAuditLog("Notifications", "Deleted notification", `Deleted notification ${notification.title}`);
    showStatus("Notification deleted successfully.", "success");
    renderNotifications();
}

function toggleNotificationRead(id) {
    const workspace = loadWorkspace();
    const notification = workspace.notifications.find((item) => item.id === id);

    if (!notification) return;

    notification.isRead = !notification.isRead;
    saveWorkspace(workspace);
    addAuditLog(
        "Notifications",
        notification.isRead ? "Marked read" : "Marked unread",
        `${notification.title} marked ${notification.isRead ? "read" : "unread"}`
    );
    renderNotifications();
}

function resetNotificationForm() {
    $("#notificationFormTitle").text("Create Notification");
    $("#notificationForm")[0].reset();
    $("#notificationId").val("");
    $("#notificationType").val("Info");
    $("#notificationRead").prop("checked", false);
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("notifications"));
    setActiveNav();
    renderNotifications();

    $("#notificationForm").on("submit", function (event) {
        event.preventDefault();
        createNotification();
    });

    $("#notificationSearch, #notificationStatusFilter, #notificationTypeFilter").on("input change", renderNotifications);

    $("#clearNotificationFilters").on("click", function () {
        $("#notificationSearch").val("");
        $("#notificationStatusFilter").val("");
        $("#notificationTypeFilter").val("");
        renderNotifications();
    });

    $("#resetNotificationForm").on("click", resetNotificationForm);
});
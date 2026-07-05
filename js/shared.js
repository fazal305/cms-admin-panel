const STORAGE_KEY = "cmsAdminPanelWorkspace";

const defaultWorkspace = {
    settings: {
        siteName: "NightCity CMS",
        adminEmail: "admin@example.com",
        defaultRoleId: "",
        darkMode: true,
        compactSidebar: false
    },
    users: [],
    roles: [],
    mediaItems: [],
    categories: [],
    notifications: [],
    analyticsEvents: [],
    auditLog: []
};

const permissionsCatalog = [
    { id: "manage_users", label: "Manage Users" },
    { id: "manage_roles", label: "Manage Roles" },
    { id: "manage_media", label: "Manage Media" },
    { id: "manage_categories", label: "Manage Categories" },
    { id: "view_analytics", label: "View Analytics" },
    { id: "manage_notifications", label: "Manage Notifications" },
    { id: "manage_settings", label: "Manage Settings" },
    { id: "view_audit_log", label: "View Audit Log" }
];

function escapeHtml(str) {
    return String(str || "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function generateId(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function formatDate(dateString) {
    if (!dateString) return "Not set";
    return new Date(dateString).toLocaleString([], {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function getTodayDate() {
    return new Date().toISOString();
}

function loadWorkspace() {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
        return seedDemoData();
    }

    try {
        const parsed = JSON.parse(stored);
        return {
            ...structuredClone(defaultWorkspace),
            ...parsed,
            settings: {
                ...defaultWorkspace.settings,
                ...(parsed.settings || {})
            }
        };
    } catch (error) {
        console.error("Workspace could not be parsed. Resetting demo data.", error);
        return seedDemoData();
    }
}

function saveWorkspace(workspace) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
    applyThemeSettings();
}

function resetWorkspace() {
    localStorage.removeItem(STORAGE_KEY);
    return seedDemoData();
}

function seedDemoData() {
    const now = getTodayDate();

    const workspace = structuredClone(defaultWorkspace);

    workspace.roles = [
        {
            id: "role-super-admin",
            name: "Super Admin",
            description: "Full access to every CMS module and workspace control.",
            permissions: permissionsCatalog.map((permission) => permission.id),
            createdAt: "2026-06-01T09:00:00.000Z"
        },
        {
            id: "role-editor",
            name: "Editor",
            description: "Creates and manages categories, notifications, and content workflows.",
            permissions: ["manage_categories", "manage_notifications", "view_analytics", "view_audit_log"],
            createdAt: "2026-06-03T10:30:00.000Z"
        },
        {
            id: "role-media-manager",
            name: "Media Manager",
            description: "Maintains the media library and reviews asset usage.",
            permissions: ["manage_media", "view_analytics"],
            createdAt: "2026-06-05T13:45:00.000Z"
        },
        {
            id: "role-viewer",
            name: "Viewer",
            description: "Read-only access to reporting and audit visibility.",
            permissions: ["view_analytics", "view_audit_log"],
            createdAt: "2026-06-07T15:10:00.000Z"
        }
    ];

    workspace.settings.defaultRoleId = "role-viewer";

    workspace.users = [
        {
            id: "user-fazal-abbas",
            name: "Fazal Abbas",
            email: "fazal@example.com",
            roleId: "role-super-admin",
            status: "Active",
            joinedAt: "2026-06-02T09:20:00.000Z"
        },
        {
            id: "user-sana-akhtar",
            name: "Sana Akhtar",
            email: "sana@example.com",
            roleId: "role-editor",
            status: "Active",
            joinedAt: "2026-06-08T11:00:00.000Z"
        },
        {
            id: "user-abdul-moiz",
            name: "Abdul Moiz",
            email: "moiz@example.com",
            roleId: "role-media-manager",
            status: "Pending",
            joinedAt: "2026-06-12T12:30:00.000Z"
        },
        {
            id: "user-ali-raza",
            name: "Ali Raza",
            email: "ali@example.com",
            roleId: "role-viewer",
            status: "Suspended",
            joinedAt: "2026-06-15T14:20:00.000Z"
        },
        {
            id: "user-ayesha-khan",
            name: "Ayesha Khan",
            email: "ayesha@example.com",
            roleId: "role-editor",
            status: "Active",
            joinedAt: "2026-06-18T16:15:00.000Z"
        },
        {
            id: "user-bilal-ahmed",
            name: "Bilal Ahmed",
            email: "bilal@example.com",
            roleId: "role-viewer",
            status: "Active",
            joinedAt: "2026-06-22T10:05:00.000Z"
        }
    ];

    workspace.mediaItems = [
        {
            id: "media-hero-banner",
            name: "Hero Banner",
            url: "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
            type: "Image",
            sizeKb: 240,
            uploadedAt: "2026-06-09T09:00:00.000Z"
        },
        {
            id: "media-launch-video",
            name: "Launch Video",
            url: "https://example.com/videos/launch.mp4",
            type: "Video",
            sizeKb: 5400,
            uploadedAt: "2026-06-10T10:00:00.000Z"
        },
        {
            id: "media-brand-guide",
            name: "Brand Guide",
            url: "https://example.com/docs/brand-guide.pdf",
            type: "Document",
            sizeKb: 760,
            uploadedAt: "2026-06-11T11:00:00.000Z"
        },
        {
            id: "media-product-shot",
            name: "Product Shot",
            url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3",
            type: "Image",
            sizeKb: 310,
            uploadedAt: "2026-06-13T13:00:00.000Z"
        },
        {
            id: "media-case-study",
            name: "Case Study Deck",
            url: "https://example.com/docs/case-study.pdf",
            type: "Document",
            sizeKb: 980,
            uploadedAt: "2026-06-14T14:00:00.000Z"
        },
        {
            id: "media-webinar",
            name: "Webinar Recording",
            url: "https://example.com/videos/webinar.mp4",
            type: "Video",
            sizeKb: 8800,
            uploadedAt: "2026-06-17T15:30:00.000Z"
        },
        {
            id: "media-icon-pack",
            name: "Icon Pack",
            url: "https://example.com/assets/icons.zip",
            type: "Other",
            sizeKb: 430,
            uploadedAt: "2026-06-19T17:45:00.000Z"
        },
        {
            id: "media-event-photo",
            name: "Event Photo",
            url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4",
            type: "Image",
            sizeKb: 390,
            uploadedAt: "2026-06-25T18:00:00.000Z"
        }
    ];

    workspace.categories = [
        {
            id: "category-announcements",
            name: "Announcements",
            slug: "announcements",
            parentId: "",
            status: "Active",
            createdAt: "2026-06-01T08:00:00.000Z"
        },
        {
            id: "category-tutorials",
            name: "Tutorials",
            slug: "tutorials",
            parentId: "",
            status: "Active",
            createdAt: "2026-06-02T08:00:00.000Z"
        },
        {
            id: "category-product-updates",
            name: "Product Updates",
            slug: "product-updates",
            parentId: "",
            status: "Active",
            createdAt: "2026-06-03T08:00:00.000Z"
        },
        {
            id: "category-case-studies",
            name: "Case Studies",
            slug: "case-studies",
            parentId: "",
            status: "Draft",
            createdAt: "2026-06-04T08:00:00.000Z"
        },
        {
            id: "category-support",
            name: "Support",
            slug: "support",
            parentId: "",
            status: "Active",
            createdAt: "2026-06-05T08:00:00.000Z"
        },
        {
            id: "category-events",
            name: "Events",
            slug: "events",
            parentId: "",
            status: "Active",
            createdAt: "2026-06-06T08:00:00.000Z"
        },
        {
            id: "category-release-notes",
            name: "Release Notes",
            slug: "release-notes",
            parentId: "category-product-updates",
            status: "Active",
            createdAt: "2026-06-07T08:00:00.000Z"
        },
        {
            id: "category-faq",
            name: "FAQ",
            slug: "faq",
            parentId: "category-support",
            status: "Archived",
            createdAt: "2026-06-08T08:00:00.000Z"
        }
    ];

    workspace.notifications = [
        {
            id: "notification-1",
            title: "System update completed",
            message: "CMS settings were updated successfully.",
            type: "Success",
            isRead: false,
            createdAt: "2026-07-01T09:00:00.000Z"
        },
        {
            id: "notification-2",
            title: "New editor joined",
            message: "Ayesha Khan accepted the workspace invitation.",
            type: "Info",
            isRead: false,
            createdAt: "2026-07-01T10:30:00.000Z"
        },
        {
            id: "notification-3",
            title: "Storage usage warning",
            message: "Media library storage usage crossed 80%.",
            type: "Warning",
            isRead: true,
            createdAt: "2026-07-02T11:45:00.000Z"
        },
        {
            id: "notification-4",
            title: "Failed import",
            message: "One workspace import file could not be parsed.",
            type: "Error",
            isRead: false,
            createdAt: "2026-07-02T13:20:00.000Z"
        },
        {
            id: "notification-5",
            title: "Category archived",
            message: "FAQ was moved to archived categories.",
            type: "Info",
            isRead: true,
            createdAt: "2026-07-03T08:15:00.000Z"
        },
        {
            id: "notification-6",
            title: "Audit export ready",
            message: "Audit log JSON export was generated.",
            type: "Success",
            isRead: true,
            createdAt: "2026-07-03T14:40:00.000Z"
        },
        {
            id: "notification-7",
            title: "Pending user review",
            message: "Abdul Moiz is waiting for account approval.",
            type: "Warning",
            isRead: false,
            createdAt: "2026-07-04T09:10:00.000Z"
        },
        {
            id: "notification-8",
            title: "Dashboard refreshed",
            message: "Analytics widgets were refreshed from local events.",
            type: "Success",
            isRead: true,
            createdAt: now
        }
    ];

    workspace.analyticsEvents = [
        { id: "event-1", module: "Users", type: "Created", value: 4, createdAt: "2026-06-01T08:00:00.000Z" },
        { id: "event-2", module: "Users", type: "Active", value: 5, createdAt: "2026-06-08T08:00:00.000Z" },
        { id: "event-3", module: "Users", type: "Active", value: 6, createdAt: "2026-06-15T08:00:00.000Z" },
        { id: "event-4", module: "Users", type: "Active", value: 6, createdAt: "2026-06-22T08:00:00.000Z" },
        { id: "event-5", module: "Media", type: "Image", value: 3, createdAt: "2026-06-23T08:00:00.000Z" },
        { id: "event-6", module: "Media", type: "Video", value: 2, createdAt: "2026-06-23T09:00:00.000Z" },
        { id: "event-7", module: "Media", type: "Document", value: 2, createdAt: "2026-06-23T10:00:00.000Z" },
        { id: "event-8", module: "Media", type: "Other", value: 1, createdAt: "2026-06-23T11:00:00.000Z" },
        { id: "event-9", module: "Notifications", type: "Info", value: 2, createdAt: "2026-07-01T08:00:00.000Z" },
        { id: "event-10", module: "Notifications", type: "Warning", value: 2, createdAt: "2026-07-02T08:00:00.000Z" },
        { id: "event-11", module: "Notifications", type: "Success", value: 3, createdAt: "2026-07-03T08:00:00.000Z" },
        { id: "event-12", module: "Notifications", type: "Error", value: 1, createdAt: "2026-07-04T08:00:00.000Z" }
    ];

    workspace.auditLog = [
        { id: "audit-1", module: "Users", action: "Created user", detail: "Created user Fazal Abbas", createdAt: "2026-06-02T09:20:00.000Z" },
        { id: "audit-2", module: "Roles", action: "Created role", detail: "Created role Super Admin", createdAt: "2026-06-02T09:25:00.000Z" },
        { id: "audit-3", module: "Users", action: "Created user", detail: "Created user Sana Akhtar", createdAt: "2026-06-08T11:00:00.000Z" },
        { id: "audit-4", module: "Media", action: "Added media", detail: "Added Hero Banner", createdAt: "2026-06-09T09:00:00.000Z" },
        { id: "audit-5", module: "Media", action: "Added media", detail: "Added Launch Video", createdAt: "2026-06-10T10:00:00.000Z" },
        { id: "audit-6", module: "Categories", action: "Created category", detail: "Created Announcements", createdAt: "2026-06-11T08:00:00.000Z" },
        { id: "audit-7", module: "Categories", action: "Created category", detail: "Created Tutorials", createdAt: "2026-06-12T08:00:00.000Z" },
        { id: "audit-8", module: "Users", action: "Updated user", detail: "Changed Abdul Moiz status to Pending", createdAt: "2026-06-12T12:30:00.000Z" },
        { id: "audit-9", module: "Settings", action: "Updated settings", detail: "Dark mode enabled", createdAt: "2026-06-13T13:15:00.000Z" },
        { id: "audit-10", module: "Media", action: "Added media", detail: "Added Product Shot", createdAt: "2026-06-13T13:20:00.000Z" },
        { id: "audit-11", module: "Notifications", action: "Created notification", detail: "Created Storage usage warning", createdAt: "2026-06-14T15:00:00.000Z" },
        { id: "audit-12", module: "Users", action: "Updated user", detail: "Suspended Ali Raza", createdAt: "2026-06-15T14:20:00.000Z" },
        { id: "audit-13", module: "Roles", action: "Updated role", detail: "Updated Editor permissions", createdAt: "2026-06-16T12:00:00.000Z" },
        { id: "audit-14", module: "Media", action: "Added media", detail: "Added Webinar Recording", createdAt: "2026-06-17T15:30:00.000Z" },
        { id: "audit-15", module: "Users", action: "Created user", detail: "Created Ayesha Khan", createdAt: "2026-06-18T16:15:00.000Z" },
        { id: "audit-16", module: "Media", action: "Added media", detail: "Added Icon Pack", createdAt: "2026-06-19T17:45:00.000Z" },
        { id: "audit-17", module: "Users", action: "Created user", detail: "Created Bilal Ahmed", createdAt: "2026-06-22T10:05:00.000Z" },
        { id: "audit-18", module: "Categories", action: "Archived category", detail: "Archived FAQ", createdAt: "2026-06-23T10:40:00.000Z" },
        { id: "audit-19", module: "Analytics", action: "Viewed report", detail: "Viewed analytics dashboard", createdAt: "2026-06-24T11:35:00.000Z" },
        { id: "audit-20", module: "Settings", action: "Exported workspace", detail: "Exported workspace JSON", createdAt: "2026-06-25T13:10:00.000Z" }
    ];

    saveWorkspace(workspace);
    return workspace;
}

function addAuditLog(module, action, detail) {
    const workspace = loadWorkspace();

    workspace.auditLog.unshift({
        id: generateId("audit"),
        module,
        action,
        detail,
        createdAt: getTodayDate()
    });

    saveWorkspace(workspace);
}

function getRoleName(workspace, roleId) {
    const role = getRoleById(workspace, roleId);
    return role ? role.name : "Unassigned";
}

function getRoleById(workspace, roleId) {
    return workspace.roles.find((role) => role.id === roleId);
}

function getUnreadNotifications(workspace) {
    return workspace.notifications.filter((notification) => !notification.isRead);
}

function calculateDashboardStats(workspace) {
    return {
        totalUsers: workspace.users.length,
        activeUsers: workspace.users.filter((user) => user.status === "Active").length,
        rolesCount: workspace.roles.length,
        mediaAssetsCount: workspace.mediaItems.length,
        categoriesCount: workspace.categories.length,
        unreadNotificationsCount: getUnreadNotifications(workspace).length
    };
}

function renderSidebar(activePage) {
    const workspace = loadWorkspace();

    return `
    <aside class="sidebar ${workspace.settings.compactSidebar ? "compact" : ""}" id="sidebar">
      <div class="brand">
        <div class="brand-mark">CMS</div>
        <div class="brand-copy">
          <p class="brand-title">${escapeHtml(workspace.settings.siteName)}</p>
          <p class="brand-subtitle">Enterprise Admin</p>
        </div>
      </div>

      <div class="nav-section-title">Workspace</div>
      <nav class="sidebar-nav">
        ${sidebarLink("index.html", "Dashboard", "01", activePage === "dashboard")}
        ${sidebarLink("users.html", "Users", "02", activePage === "users")}
        ${sidebarLink("roles.html", "Roles", "03", activePage === "roles")}
        ${sidebarLink("media-library.html", "Media Library", "04", activePage === "media")}
        ${sidebarLink("categories.html", "Categories", "05", activePage === "categories")}
        ${sidebarLink("analytics.html", "Analytics", "06", activePage === "analytics")}
        ${sidebarLink("notifications.html", "Notifications", "07", activePage === "notifications")}
        ${sidebarLink("settings.html", "Settings", "08", activePage === "settings")}
        ${sidebarLink("audit-log.html", "Audit Log", "09", activePage === "audit")}
      </nav>
    </aside>
  `;
}

function sidebarLink(href, label, icon, isActive) {
    return `
    <a class="nav-link ${isActive ? "active" : ""}" href="${href}">
      <span class="nav-icon">${icon}</span>
      <span class="nav-label">${label}</span>
    </a>
  `;
}

function setActiveNav() {
    const currentFile = window.location.pathname.split("/").pop() || "index.html";

    $(".nav-link").each(function () {
        const href = $(this).attr("href");
        $(this).toggleClass("active", href === currentFile);
    });
}

function showStatus(message, type) {
    $(".status-message").remove();

    const statusClass = type ? `badge-${type}` : "badge-info";
    const status = $(`
    <div class="status-message">
      <span class="badge-status ${statusClass}">${escapeHtml(type || "info")}</span>
      <div class="mt-2">${escapeHtml(message)}</div>
    </div>
  `);

    $("body").append(status);

    setTimeout(() => {
        status.fadeOut(180, function () {
            $(this).remove();
        });
    }, 2600);
}

function renderEmptyState(message) {
    return `<div class="empty-state">${escapeHtml(message)}</div>`;
}

function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

function copyText(text, message) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(() => {
            showStatus(message || "Copied to clipboard.", "success");
        });
        return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    showStatus(message || "Copied to clipboard.", "success");
}

function applyThemeSettings() {
    const stored = localStorage.getItem(STORAGE_KEY);
    let settings = defaultWorkspace.settings;

    if (stored) {
        try {
            settings = {
                ...settings,
                ...(JSON.parse(stored).settings || {})
            };
        } catch (error) {
            console.error("Theme settings could not be applied.", error);
        }
    }

    document.body.classList.toggle("light-mode", !settings.darkMode);
    $(".sidebar").toggleClass("compact", Boolean(settings.compactSidebar));
}

function slugify(text) {
    return String(text || "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}


function showPageLoader() {
    document.body.classList.add("is-loading");
}

function hidePageLoader() {
    window.setTimeout(() => {
        document.body.classList.add("page-ready");
        document.body.classList.remove("is-loading", "is-transitioning");
    }, 120);
}

function bindPageTransitions() {
    $(document).off("click.pageTransition", "a[href$='.html']");
    $(document).on("click.pageTransition", "a[href$='.html']", function (event) {
        const href = $(this).attr("href");
        const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.which === 2;
        const opensElsewhere = $(this).attr("target") === "_blank";
        const currentFile = window.location.pathname.split("/").pop() || "index.html";

        if (!href || href === currentFile || isModifiedClick || opensElsewhere) {
            return;
        }

        event.preventDefault();
        document.body.classList.add("is-transitioning", "is-loading");

        window.setTimeout(() => {
            window.location.href = href;
        }, 180);
    });

    window.addEventListener("pageshow", hidePageLoader);
}

$(document).ready(function () {
    applyThemeSettings();
    bindPageTransitions();
    hidePageLoader();

    $(document).on("click", "#mobileNavToggle", function () {
        $("#sidebar").toggleClass("open");
    });

    $(document).on("click", ".main-content", function () {
        $("#sidebar").removeClass("open");
    });
});



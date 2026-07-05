let dashboardChartInstance = null;

function renderDashboardStats() {
    const workspace = loadWorkspace();
    const stats = calculateDashboardStats(workspace);

    const cards = [
        {
            label: "Total Users",
            value: stats.totalUsers,
            note: `${stats.activeUsers} active accounts`
        },
        {
            label: "Roles",
            value: stats.rolesCount,
            note: "Permission groups configured"
        },
        {
            label: "Media Assets",
            value: stats.mediaAssetsCount,
            note: "Images, videos, documents"
        },
        {
            label: "Categories",
            value: stats.categoriesCount,
            note: "Content taxonomy nodes"
        },
        {
            label: "Unread Alerts",
            value: stats.unreadNotificationsCount,
            note: "Notifications need review"
        },
        {
            label: "Audit Records",
            value: workspace.auditLog.length,
            note: "Tracked admin actions"
        },
        {
            label: "Analytics Events",
            value: workspace.analyticsEvents.length,
            note: "Local event samples"
        },
        {
            label: "Active Rate",
            value: stats.totalUsers ? `${Math.round((stats.activeUsers / stats.totalUsers) * 100)}%` : "0%",
            note: "Active user ratio"
        }
    ];

    $("#dashboardStats").html(
        cards.map((card) => `
      <article class="metric-card">
        <div class="metric-label">${escapeHtml(card.label)}</div>
        <div class="metric-value">${escapeHtml(card.value)}</div>
        <div class="metric-note">${escapeHtml(card.note)}</div>
      </article>
    `).join("")
    );
}

function renderRecentAuditLog() {
    const workspace = loadWorkspace();
    const recentItems = workspace.auditLog.slice(0, 6);

    if (!recentItems.length) {
        $("#recentAuditLog").html(renderEmptyState("No audit activity has been recorded yet."));
        return;
    }

    $("#recentAuditLog").html(`
    <div class="audit-timeline">
      ${recentItems.map((item) => `
        <article class="audit-item">
          <div class="d-flex align-items-start justify-content-between gap-3">
            <div>
              <strong>${escapeHtml(item.action)}</strong>
              <div class="audit-meta">${escapeHtml(item.module)} · ${escapeHtml(formatDate(item.createdAt))}</div>
            </div>
            <span class="badge-status badge-info">${escapeHtml(item.module)}</span>
          </div>
          <div class="mt-2 text-secondary-emphasis">${escapeHtml(item.detail)}</div>
        </article>
      `).join("")}
    </div>
  `);
}

function renderDashboardChart() {
    const workspace = loadWorkspace();
    const context = document.getElementById("dashboardChart");

    if (!context || typeof Chart === "undefined") {
        return;
    }

    const stats = calculateDashboardStats(workspace);
    const chartData = {
        labels: ["Users", "Active", "Roles", "Media", "Categories", "Unread"],
        datasets: [
            {
                label: "Workspace Counts",
                data: [
                    stats.totalUsers,
                    stats.activeUsers,
                    stats.rolesCount,
                    stats.mediaAssetsCount,
                    stats.categoriesCount,
                    stats.unreadNotificationsCount
                ],
                borderColor: "#22d3ee",
                backgroundColor: "rgba(34, 211, 238, 0.18)",
                pointBackgroundColor: "#a855f7",
                pointBorderColor: "#f7fbff",
                pointRadius: 5,
                tension: 0.35,
                fill: true
            }
        ]
    };

    if (dashboardChartInstance) {
        dashboardChartInstance.destroy();
    }

    dashboardChartInstance = new Chart(context, {
        type: "line",
        data: chartData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#f7fbff"
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "#9aabc7"
                    },
                    grid: {
                        color: "rgba(154, 171, 199, 0.14)"
                    }
                },
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: "#9aabc7",
                        precision: 0
                    },
                    grid: {
                        color: "rgba(154, 171, 199, 0.14)"
                    }
                }
            }
        }
    });
}

function renderQuickActions() {
    const actions = [
        {
            href: "users.html",
            title: "Add or Review Users",
            text: "Create accounts, update status, and assign roles."
        },
        {
            href: "roles.html",
            title: "Manage Permissions",
            text: "Edit role access and protect assigned roles."
        },
        {
            href: "media-library.html",
            title: "Upload Media URL",
            text: "Add images, videos, documents, and other assets."
        },
        {
            href: "analytics.html",
            title: "Open Analytics",
            text: "Review charts and export a workspace report."
        }
    ];

    $("#quickActions").html(
        actions.map((action) => `
      <a class="quick-action-card" href="${action.href}">
        <strong>${escapeHtml(action.title)}</strong>
        <div class="metric-note mt-1">${escapeHtml(action.text)}</div>
      </a>
    `).join("")
    );
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("dashboard"));
    setActiveNav();
    renderDashboardStats();
    renderRecentAuditLog();
    renderDashboardChart();
    renderQuickActions();
});
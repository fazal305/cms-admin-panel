const analyticsCharts = {};

function destroyChart(id) {
    if (analyticsCharts[id]) {
        analyticsCharts[id].destroy();
    }
}

function chartBaseOptions() {
    return {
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
    };
}

function countBy(items, key) {
    return items.reduce((accumulator, item) => {
        const value = item[key] || "Unknown";
        accumulator[value] = (accumulator[value] || 0) + 1;
        return accumulator;
    }, {});
}

function renderAnalyticsCards() {
    const workspace = loadWorkspace();
    const stats = calculateDashboardStats(workspace);
    const totalStorage = workspace.mediaItems.reduce((sum, item) => sum + Number(item.sizeKb || 0), 0);

    const cards = [
        { label: "Total Users", value: stats.totalUsers, note: `${stats.activeUsers} active users` },
        { label: "Media Storage", value: `${totalStorage} KB`, note: `${stats.mediaAssetsCount} media assets` },
        { label: "Categories", value: stats.categoriesCount, note: "Across active, draft, archived" },
        { label: "Unread Notifications", value: stats.unreadNotificationsCount, note: "Pending admin attention" }
    ];

    $("#analyticsCards").html(
        cards.map((card) => `
      <article class="metric-card">
        <div class="metric-label">${escapeHtml(card.label)}</div>
        <div class="metric-value">${escapeHtml(card.value)}</div>
        <div class="metric-note">${escapeHtml(card.note)}</div>
      </article>
    `).join("")
    );
}

function renderUsersGrowthChart() {
    const workspace = loadWorkspace();
    const ctx = document.getElementById("usersGrowthChart");
    if (!ctx || typeof Chart === "undefined") return;

    const sortedUsers = [...workspace.users].sort((a, b) => new Date(a.joinedAt) - new Date(b.joinedAt));
    const labels = sortedUsers.map((user) => new Date(user.joinedAt).toLocaleDateString([], { month: "short", day: "2-digit" }));
    const data = sortedUsers.map((_, index) => index + 1);

    destroyChart("usersGrowthChart");
    analyticsCharts.usersGrowthChart = new Chart(ctx, {
        type: "line",
        data: {
            labels,
            datasets: [{
                label: "Users",
                data,
                borderColor: "#22d3ee",
                backgroundColor: "rgba(34, 211, 238, 0.18)",
                tension: 0.35,
                fill: true
            }]
        },
        options: chartBaseOptions()
    });
}

function renderMediaTypeChart() {
    const workspace = loadWorkspace();
    const ctx = document.getElementById("mediaTypeChart");
    if (!ctx || typeof Chart === "undefined") return;

    const counts = countBy(workspace.mediaItems, "type");

    destroyChart("mediaTypeChart");
    analyticsCharts.mediaTypeChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: Object.keys(counts),
            datasets: [{
                data: Object.values(counts),
                backgroundColor: ["#22d3ee", "#a855f7", "#4ade80", "#facc15"]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#f7fbff"
                    }
                }
            }
        }
    });
}

function renderCategoryDistributionChart() {
    const workspace = loadWorkspace();
    const ctx = document.getElementById("categoryDistributionChart");
    if (!ctx || typeof Chart === "undefined") return;

    const counts = countBy(workspace.categories, "status");

    destroyChart("categoryDistributionChart");
    analyticsCharts.categoryDistributionChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: Object.keys(counts),
            datasets: [{
                label: "Categories",
                data: Object.values(counts),
                backgroundColor: ["rgba(74, 222, 128, 0.72)", "rgba(34, 211, 238, 0.72)", "rgba(154, 171, 199, 0.72)"],
                borderColor: ["#4ade80", "#22d3ee", "#9aabc7"],
                borderWidth: 1
            }]
        },
        options: chartBaseOptions()
    });
}

function renderNotificationActivityChart() {
    const workspace = loadWorkspace();
    const ctx = document.getElementById("notificationActivityChart");
    if (!ctx || typeof Chart === "undefined") return;

    const counts = countBy(workspace.notifications, "type");

    destroyChart("notificationActivityChart");
    analyticsCharts.notificationActivityChart = new Chart(ctx, {
        type: "radar",
        data: {
            labels: Object.keys(counts),
            datasets: [{
                label: "Notifications",
                data: Object.values(counts),
                borderColor: "#a855f7",
                backgroundColor: "rgba(168, 85, 247, 0.24)",
                pointBackgroundColor: "#22d3ee"
            }]
        },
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
                r: {
                    angleLines: {
                        color: "rgba(154, 171, 199, 0.22)"
                    },
                    grid: {
                        color: "rgba(154, 171, 199, 0.18)"
                    },
                    pointLabels: {
                        color: "#f7fbff"
                    },
                    ticks: {
                        color: "#9aabc7",
                        backdropColor: "transparent",
                        precision: 0
                    }
                }
            }
        }
    });
}

function exportAnalyticsReport() {
    const workspace = loadWorkspace();
    const report = {
        generatedAt: getTodayDate(),
        dateRangeDays: Number($("#dateRange").val()),
        stats: calculateDashboardStats(workspace),
        mediaTypes: countBy(workspace.mediaItems, "type"),
        categoryStatuses: countBy(workspace.categories, "status"),
        notificationTypes: countBy(workspace.notifications, "type"),
        analyticsEvents: workspace.analyticsEvents
    };

    downloadJson("cms-analytics-report.json", report);
    addAuditLog("Analytics", "Exported report", "Exported analytics report JSON");
    showStatus("Analytics report exported.", "success");
}

function renderAllAnalytics() {
    renderAnalyticsCards();
    renderUsersGrowthChart();
    renderMediaTypeChart();
    renderCategoryDistributionChart();
    renderNotificationActivityChart();
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("analytics"));
    setActiveNav();
    renderAllAnalytics();

    $("#applyDateRange").on("click", function () {
        renderAllAnalytics();
        showStatus(`Analytics range set to ${$("#dateRange").val()} days.`, "info");
    });

    $("#exportAnalytics").on("click", exportAnalyticsReport);
});
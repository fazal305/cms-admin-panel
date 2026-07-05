function loadAuditFilters() {
    const workspace = loadWorkspace();

    const modules = [...new Set(workspace.auditLog.map((item) => item.module))].sort();
    const actions = [...new Set(workspace.auditLog.map((item) => item.action))].sort();

    $("#auditModuleFilter").html(`
    <option value="">All modules</option>
    ${modules.map((module) => `<option>${escapeHtml(module)}</option>`).join("")}
  `);

    $("#auditActionFilter").html(`
    <option value="">All action types</option>
    ${actions.map((action) => `<option>${escapeHtml(action)}</option>`).join("")}
  `);
}

function filterAuditLog() {
    const workspace = loadWorkspace();
    const search = $("#auditSearch").val().toLowerCase().trim();
    const module = $("#auditModuleFilter").val();
    const action = $("#auditActionFilter").val();

    return workspace.auditLog.filter((item) => {
        const matchesSearch = !search ||
            item.action.toLowerCase().includes(search) ||
            item.detail.toLowerCase().includes(search) ||
            item.module.toLowerCase().includes(search);

        const matchesModule = !module || item.module === module;
        const matchesAction = !action || item.action === action;

        return matchesSearch && matchesModule && matchesAction;
    });
}

function renderAuditLog() {
    const items = filterAuditLog();

    if (!items.length) {
        $("#auditLogTable").html(renderEmptyState("No audit records match the current filters."));
        return;
    }

    $("#auditLogTable").html(`
    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead>
          <tr>
            <th>Time</th>
            <th>Module</th>
            <th>Action</th>
            <th>Detail</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((item) => `
            <tr>
              <td>${escapeHtml(formatDate(item.createdAt))}</td>
              <td><span class="badge-status badge-info">${escapeHtml(item.module)}</span></td>
              <td><strong>${escapeHtml(item.action)}</strong></td>
              <td>${escapeHtml(item.detail)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `);
}

function exportAuditLog() {
    const workspace = loadWorkspace();

    downloadJson("cms-audit-log.json", {
        exportedAt: getTodayDate(),
        totalRecords: workspace.auditLog.length,
        records: workspace.auditLog
    });

    addAuditLog("Audit Log", "Exported audit log", "Exported audit log JSON");
    loadAuditFilters();
    renderAuditLog();
    showStatus("Audit log exported successfully.", "success");
}

function clearAuditLog() {
    if (!confirm("Clear all audit log records?")) {
        return;
    }

    const workspace = loadWorkspace();

    workspace.auditLog = [{
        id: generateId("audit"),
        module: "Audit Log",
        action: "Cleared audit log",
        detail: "Cleared previous audit log records",
        createdAt: getTodayDate()
    }];

    saveWorkspace(workspace);
    loadAuditFilters();
    renderAuditLog();
    showStatus("Audit log cleared.", "warning");
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("audit"));
    setActiveNav();
    loadAuditFilters();
    renderAuditLog();

    $("#auditSearch, #auditModuleFilter, #auditActionFilter").on("input change", renderAuditLog);

    $("#clearAuditFilters").on("click", function () {
        $("#auditSearch").val("");
        $("#auditModuleFilter").val("");
        $("#auditActionFilter").val("");
        renderAuditLog();
    });

    $("#exportAuditLog").on("click", exportAuditLog);
    $("#clearAuditLog").on("click", clearAuditLog);
});
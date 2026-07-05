function renderSettingsForm() {
    const workspace = loadWorkspace();

    $("#siteName").val(workspace.settings.siteName);
    $("#adminEmail").val(workspace.settings.adminEmail);
    $("#darkMode").prop("checked", workspace.settings.darkMode);
    $("#compactSidebar").prop("checked", workspace.settings.compactSidebar);

    $("#defaultRole").html(
        workspace.roles.map((role) => `
      <option value="${role.id}">${escapeHtml(role.name)}</option>
    `).join("")
    );

    $("#defaultRole").val(workspace.settings.defaultRoleId);
}

function saveSettings() {
    const workspace = loadWorkspace();

    workspace.settings.siteName = $("#siteName").val().trim();
    workspace.settings.adminEmail = $("#adminEmail").val().trim();
    workspace.settings.defaultRoleId = $("#defaultRole").val();
    workspace.settings.darkMode = $("#darkMode").is(":checked");
    workspace.settings.compactSidebar = $("#compactSidebar").is(":checked");

    if (!workspace.settings.siteName || !workspace.settings.adminEmail) {
        showStatus("Site name and admin email are required.", "warning");
        return;
    }

    saveWorkspace(workspace);
    addAuditLog("Settings", "Updated settings", "Updated workspace settings");
    $("#sidebarMount").html(renderSidebar("settings"));
    setActiveNav();
    showStatus("Settings saved successfully.", "success");
}

function toggleDarkMode() {
    const workspace = loadWorkspace();
    workspace.settings.darkMode = $("#darkMode").is(":checked");
    saveWorkspace(workspace);
}

function toggleCompactSidebar() {
    const workspace = loadWorkspace();
    workspace.settings.compactSidebar = $("#compactSidebar").is(":checked");
    saveWorkspace(workspace);
    $("#sidebarMount").html(renderSidebar("settings"));
    setActiveNav();
}

function exportWorkspace() {
    const workspace = loadWorkspace();
    downloadJson("cms-admin-workspace.json", workspace);
    addAuditLog("Settings", "Exported workspace", "Exported workspace JSON");
    showStatus("Workspace exported successfully.", "success");
}

function importWorkspace(event) {
    const file = event.target.files[0];

    if (!file) {
        return;
    }

    const reader = new FileReader();

    reader.onload = function () {
        try {
            const importedWorkspace = JSON.parse(reader.result);

            if (!importedWorkspace.settings || !Array.isArray(importedWorkspace.users)) {
                throw new Error("Invalid workspace file.");
            }

            saveWorkspace(importedWorkspace);
            addAuditLog("Settings", "Imported workspace", "Imported workspace JSON");
            renderSettingsForm();
            $("#sidebarMount").html(renderSidebar("settings"));
            setActiveNav();
            showStatus("Workspace imported successfully.", "success");
        } catch (error) {
            showStatus("Could not import that workspace JSON file.", "error");
        }

        $("#importWorkspace").val("");
    };

    reader.readAsText(file);
}

function resetDemoWorkspace() {
    if (!confirm("Reset all local data to demo data?")) {
        return;
    }

    resetWorkspace();
    addAuditLog("Settings", "Reset demo data", "Reset workspace to demo data");
    renderSettingsForm();
    $("#sidebarMount").html(renderSidebar("settings"));
    setActiveNav();
    showStatus("Demo data reset successfully.", "success");
}

function clearWorkspace() {
    if (!confirm("Clear all CMS Admin Panel localStorage data? This cannot be undone.")) {
        return;
    }

    localStorage.removeItem(STORAGE_KEY);
    showStatus("localStorage cleared. Reload any page to seed demo data again.", "warning");
    renderSettingsForm();
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("settings"));
    setActiveNav();
    renderSettingsForm();

    $("#settingsForm").on("submit", function (event) {
        event.preventDefault();
        saveSettings();
    });

    $("#darkMode").on("change", toggleDarkMode);
    $("#compactSidebar").on("change", toggleCompactSidebar);
    $("#exportWorkspace").on("click", exportWorkspace);
    $("#importWorkspace").on("change", importWorkspace);
    $("#resetDemoWorkspace").on("click", resetDemoWorkspace);
    $("#clearWorkspace").on("click", clearWorkspace);
});
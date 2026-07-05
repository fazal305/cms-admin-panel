let currentMediaView = "grid";

function filterMediaItems() {
    const workspace = loadWorkspace();
    const search = $("#mediaSearch").val().toLowerCase().trim();
    const type = $("#mediaTypeFilter").val();

    return workspace.mediaItems.filter((item) => {
        const matchesSearch = !search ||
            item.name.toLowerCase().includes(search) ||
            item.url.toLowerCase().includes(search);

        const matchesType = !type || item.type === type;

        return matchesSearch && matchesType;
    });
}

function renderMediaGrid() {
    const items = filterMediaItems();

    if (!items.length) {
        $("#mediaView").html(renderEmptyState("No media items match the current filters."));
        return;
    }

    $("#mediaView").html(`
    <div class="media-grid">
      ${items.map((item) => `
        <article class="media-card">
          <div class="media-preview">
            ${item.type === "Image"
            ? `<img src="${escapeHtml(item.url)}" alt="${escapeHtml(item.name)}">`
            : `<span class="badge-status badge-info">${escapeHtml(item.type)}</span>`
        }
          </div>
          <div class="media-body">
            <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
              <strong>${escapeHtml(item.name)}</strong>
              <span class="badge-status badge-draft">${escapeHtml(item.type)}</span>
            </div>
            <div class="metric-note mb-3">${escapeHtml(item.sizeKb)} KB · ${escapeHtml(formatDate(item.uploadedAt))}</div>
            <div class="action-row">
              <button class="btn btn-sm btn-soft" type="button" onclick="copyMediaUrl('${item.id}')">Copy</button>
              <button class="btn btn-sm btn-soft" type="button" onclick="editMediaItem('${item.id}')">Edit</button>
              <button class="btn btn-sm btn-outline-danger" type="button" onclick="deleteMediaItem('${item.id}')">Delete</button>
            </div>
          </div>
        </article>
      `).join("")}
    </div>
  `);
}

function renderMediaTable() {
    const items = filterMediaItems();

    if (!items.length) {
        $("#mediaView").html(renderEmptyState("No media items match the current filters."));
        return;
    }

    $("#mediaView").html(`
    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Size</th>
            <th>Uploaded</th>
            <th>URL</th>
            <th class="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          ${items.map((item) => `
            <tr>
              <td><strong>${escapeHtml(item.name)}</strong></td>
              <td><span class="badge-status badge-info">${escapeHtml(item.type)}</span></td>
              <td>${escapeHtml(item.sizeKb)} KB</td>
              <td>${escapeHtml(formatDate(item.uploadedAt))}</td>
              <td class="text-truncate" style="max-width: 220px;">${escapeHtml(item.url)}</td>
              <td>
                <div class="action-row justify-content-end">
                  <button class="btn btn-sm btn-soft" type="button" onclick="copyMediaUrl('${item.id}')">Copy</button>
                  <button class="btn btn-sm btn-soft" type="button" onclick="editMediaItem('${item.id}')">Edit</button>
                  <button class="btn btn-sm btn-outline-danger" type="button" onclick="deleteMediaItem('${item.id}')">Delete</button>
                </div>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `);
}

function renderMedia() {
    if (currentMediaView === "grid") {
        renderMediaGrid();
    } else {
        renderMediaTable();
    }
}

function createMediaItem() {
    const workspace = loadWorkspace();
    const id = $("#mediaId").val();
    const name = $("#mediaName").val().trim();
    const url = $("#mediaUrl").val().trim();
    const type = $("#mediaType").val();
    const sizeKb = Number($("#mediaSize").val());

    if (!name || !url || !type || !sizeKb) {
        showStatus("Complete all media fields before saving.", "warning");
        return;
    }

    if (id) {
        const item = workspace.mediaItems.find((media) => media.id === id);
        if (!item) return;

        item.name = name;
        item.url = url;
        item.type = type;
        item.sizeKb = sizeKb;

        saveWorkspace(workspace);
        addAuditLog("Media", "Updated media", `Updated media ${name}`);
        showStatus("Media item updated successfully.", "success");
    } else {
        workspace.mediaItems.unshift({
            id: generateId("media"),
            name,
            url,
            type,
            sizeKb,
            uploadedAt: getTodayDate()
        });

        saveWorkspace(workspace);
        addAuditLog("Media", "Added media", `Added media ${name}`);
        showStatus("Media item created successfully.", "success");
    }

    resetMediaForm();
    renderMedia();
}

function editMediaItem(id) {
    const workspace = loadWorkspace();
    const item = workspace.mediaItems.find((media) => media.id === id);

    if (!item) return;

    $("#mediaFormTitle").text("Edit Media Item");
    $("#mediaId").val(item.id);
    $("#mediaName").val(item.name);
    $("#mediaUrl").val(item.url);
    $("#mediaType").val(item.type);
    $("#mediaSize").val(item.sizeKb);
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteMediaItem(id) {
    const workspace = loadWorkspace();
    const item = workspace.mediaItems.find((media) => media.id === id);

    if (!item) return;

    if (!confirm(`Delete ${item.name}?`)) {
        return;
    }

    workspace.mediaItems = workspace.mediaItems.filter((media) => media.id !== id);
    saveWorkspace(workspace);
    addAuditLog("Media", "Deleted media", `Deleted media ${item.name}`);
    showStatus("Media item deleted successfully.", "success");
    renderMedia();
}

function copyMediaUrl(id) {
    const workspace = loadWorkspace();
    const item = workspace.mediaItems.find((media) => media.id === id);

    if (!item) return;

    copyText(item.url, `Copied URL for ${item.name}.`);
    addAuditLog("Media", "Copied media URL", `Copied URL for ${item.name}`);
}

function toggleMediaView() {
    currentMediaView = currentMediaView === "grid" ? "table" : "grid";
    $("#toggleView").text(currentMediaView === "grid" ? "Table View" : "Grid View");
    renderMedia();
}

function resetMediaForm() {
    $("#mediaFormTitle").text("Add Media Item");
    $("#mediaForm")[0].reset();
    $("#mediaId").val("");
    $("#mediaType").val("Image");
}

$(document).ready(function () {
    $("#sidebarMount").html(renderSidebar("media"));
    setActiveNav();
    renderMedia();

    $("#mediaForm").on("submit", function (event) {
        event.preventDefault();
        createMediaItem();
    });

    $("#mediaSearch, #mediaTypeFilter").on("input change", renderMedia);

    $("#toggleView").on("click", toggleMediaView);

    $("#clearMediaFilters").on("click", function () {
        $("#mediaSearch").val("");
        $("#mediaTypeFilter").val("");
        renderMedia();
    });

    $("#resetMediaForm").on("click", resetMediaForm);
});
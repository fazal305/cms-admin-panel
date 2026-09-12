# CMS Admin Panel

A browser-based enterprise admin interface for managing users, roles,
media library assets, categories, analytics, notifications, settings,
and audit logs with local workspace persistence.

## Live Links

- GitHub Repository: [fazal305/cms-admin-panel](https://github.com/fazal305/cms-admin-panel)
- Live Demo: [https://fazal305.github.io/cms-admin-panel/](https://fazal305.github.io/cms-admin-panel/)

## Overview

CMS Admin Panel is a multi-page browser application that demonstrates enterprise frontend workflows without build tools or backend services. It uses shared navigation, Bootstrap UI, jQuery interactions, Chart.js charts, and localStorage persistence to create a complete admin dashboard experience.

The project is designed as a professional SaaS-style control panel for managing users, roles, media assets, categories, notifications, analytics, settings, and audit activity.

This is a domain adaptation of a shared admin-dashboard shell also used in a [CRM](https://github.com/fazal305/crm-dashboard) and an [HR portal](https://github.com/fazal305/hr-management-portal); see [school-management-dashboard](https://github.com/fazal305/school-management-dashboard) for the most complete build of that system.

## Pages

- Dashboard: `index.html`
- Users: `users.html`
- Roles: `roles.html`
- Media Library: `media-library.html`
- Categories: `categories.html`
- Analytics: `analytics.html`
- Notifications: `notifications.html`
- Settings: `settings.html`
- Audit Log: `audit-log.html`

## Features

- Multi-page admin dashboard architecture
- Shared sidebar navigation with active page state
- Dashboard metric cards and activity chart
- User CRUD with role assignment and status control
- Role CRUD with permission checklist
- Assigned role deletion protection
- Media library CRUD with grid and table views
- Media search, type filtering, and copy URL workflow
- Category CRUD with parent category selector
- Automatic category slug generation
- Analytics overview cards and Chart.js visualizations
- Notification CRUD with read/unread state
- Workspace settings with dark mode and compact sidebar
- Workspace JSON export and import
- Demo data reset and localStorage clearing
- Audit log search, filtering, export, and clearing
- localStorage persistence across all pages

## Technologies Used

- HTML5
- CSS3
- Bootstrap 5
- jQuery
- Vanilla JavaScript
- Chart.js
- LocalStorage
- Blob API
- Clipboard API

## Learning Outcomes

- Build a no-build multi-page frontend application
- Structure page-specific JavaScript modules
- Share utilities and state helpers across pages
- Implement CRUD workflows with localStorage persistence
- Design enterprise-style dashboard interfaces
- Build searchable and filterable data tables
- Render charts with Chart.js
- Track user actions through an audit logging system
- Export and import JSON data in the browser
- Keep a consistent product layout across many pages

## Architecture Notes

CMS Admin Panel uses a multi-page frontend architecture. Each major module has its own HTML file and its own JavaScript file, while shared helpers live in `js/shared.js`.

The localStorage workspace model is the source of truth for settings, users, roles, media items, categories, notifications, analytics events, and audit logs. Each CRUD page loads the workspace, updates its module data, saves the workspace, and records an audit log entry.

Enterprise admin CRUD workflows are separated by module so the app remains easy to inspect and extend. Chart.js renders dashboard and analytics visualizations directly in the browser. The audit logging system records important admin actions and supports search, filtering, export, and clearing.

The app uses a no-build browser architecture. Bootstrap, jQuery, and Chart.js are loaded from CDNs, so the project can run locally by opening `index.html`.

## Folder Structure

```text
cms-admin-panel/
  index.html
  users.html
  roles.html
  media-library.html
  categories.html
  analytics.html
  notifications.html
  settings.html
  audit-log.html

  styles.css

  js/
    shared.js
    dashboard.js
    users.js
    roles.js
    media-library.js
    categories.js
    analytics.js
    notifications.js
    settings.js
    audit-log.js

  README.md
  LICENSE
  .gitignore
```

How To Run Locally
git clone https://github.com/fazal305/cms-admin-panel.git
cd cms-admin-panel
Then open index.html in your browser.
No build step, package install, or local server is required.
How To Use
Open index.html.
Review dashboard metrics, quick actions, chart, and recent audit activity.
Use the sidebar to navigate between admin modules.
Manage users from the Users page.
Manage roles and permissions from the Roles page.
Add and organize media assets from the Media Library page.
Manage category hierarchy from the Categories page.
Review charts and export analytics from the Analytics page.
Create and manage notifications from the Notifications page.
Update workspace settings or export/import workspace JSON from Settings.
Review and export administrative activity from Audit Log.
Sample Workflow
Add a user from the Users page.
Create a role from the Roles page.
Assign permissions to that role.
Assign the role to a user.
Add a media item by URL in the Media Library.
Create a category and generate its slug.
View analytics charts.
Create and manage notifications.
Review the audit log to confirm actions were recorded.
Export the workspace JSON from Settings.

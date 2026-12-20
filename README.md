# TaskFlow | TXON_03

A responsive, dark-mode **Dynamic To-Do List (CRUD)** web application built with pure **HTML5, CSS3, and Vanilla JavaScript** for the **TXON Web Development Internship (Week 03 — Task 03)**.

Live Demo: https://adarshkan2006.github.io/TXON_03/

## Features
- **Create Tasks:** Add tasks with priority levels (`High`, `Medium`, `Low`), `Enter` key support, and inline empty-input validation.
- **Read & Display:** Clean task cards with priority badges, creation timestamps, live counters (`Total`, `Active`, `Completed`), and friendly empty-state feedback.
- **Update & Lock Completed Tasks:**
  - Active tasks support inline editing (`Enter` / `Save` to confirm, `Escape` to cancel).
  - Once marked completed, tasks are **permanently locked** (disabled checkbox, no title click-to-toggle, `Edit` button hidden) and display a `Done: [timestamp]` label.
- **Delete & Bulk Clear:** Smooth individual task deletion and one-click **Clear Completed**.
- **Task Activity History (`txon_03_history`):**
  - Dedicated **History** tab with a live count badge.
  - Logs `Added`, `Completed`, `Edited`, and `Deleted` actions (including bulk `Clear Completed` removals) with color-coded badges, priority, and timestamps.
  - Supports keyword search by title or action and a **Clear History** button.
- **Persistent Storage:** Automatically saves tasks (`txon_03_tasks`) and activity history (`txon_03_history`) in browser `localStorage`.

## Project Structure
```text
TXON_03/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started
1. Clone the repository:
   ```bash
   git clone https://github.com/adarshkan2006/TXON_03.git
   ```
2. Open `index.html` directly in any modern web browser.

## Author
**Adarsh Sanoj Kanoujia**  
GitHub: [https://github.com/adarshkan2006](https://github.com/adarshkan2006)

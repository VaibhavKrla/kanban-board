# Pro-Stream Kanban: A Vanilla JS Productivity Suite

A professional-grade, fully responsive Kanban board built with vanilla HTML, CSS, and JavaScript. Zero dependencies, maximum performance.

## Feature Highlights

- **Dark Mode** - Seamless theme switching with preference persistence
- **Dynamic Due Dates** - Date picker with real-time overdue detection and visual indicators
- **HTML5 Drag & Drop** - Native drag-and-drop API for smooth card movement between columns
- **Priority System** - Color-coded priority tags (Low/Medium/High) on each task
- **Category Filtering** - Filter tasks by category with live updates
- **LocalStorage Persistence** - Complete board state survives page refreshes
- **Empty States** - User-friendly hints when columns are empty
- **Responsive Design** - CSS Grid adapts perfectly from desktop to mobile
- **Delete Functionality** - Remove tasks with confirmation

## Project Structure

```
├── index.html      # Main HTML structure with modal forms
├── style.css       # All styles with CSS custom properties for theming
├── script.js       # Application logic, state management, and interactivity
├── CLAUDE.md       # Development guidelines for Claude Code
└── README.md       # This file
```

## How to Use

1. Simply open `index.html` in any modern browser
2. Click "+ Add Card" to create new task cards with title, description, category, priority, due date, and status
3. Drag and drop cards between To Do, In Progress, and Done columns
4. Use the category filter dropdown to view specific types of tasks
5. Toggle dark mode with the moon/sun icon in the header
6. All data is automatically saved to LocalStorage - your board persists across sessions!

## Technical Implementation

### CSS Variables for Theme Toggle
We use CSS Custom Properties (variables) defined in `:root` to control all colors, spacing, and typography. The dark mode theme overrides these variables, allowing instant theme switching without JavaScript re-styling:

```css
:root {
    --color-bg: #f4f5f7;
    --color-surface: #ffffff;
    /* ... more variables */
}

body.dark-mode {
    --color-bg: #1a1a1b;
    --color-surface: #252526;
    /* ... dark mode overrides */
}
```

This approach enables clean, maintainable theming and easy future customization.

### LocalStorage API for State Sync
The entire board state (array of card objects) is serialized to JSON and saved to LocalStorage on every change:

- **Saving**: `localStorage.setItem('kanban-cards', JSON.stringify(cards))`
- **Loading**: `JSON.parse(localStorage.getItem('kanban-cards'))`

The state includes all card properties: title, description, category, priority, dueDate, status, and timestamps. Backwards compatibility is maintained by detecting missing fields and applying defaults during load.

### Overdue Task Detection Logic
Due date overdue status is computed by comparing the due date (stripped of time) against the current date:

```javascript
function isOverdue(dueDate, status) {
    if (status === 'done') return false; // Completed tasks are never overdue
    const due = new Date(dueDate);
    const today = new Date();
    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return due < today;
}
```

Overdue tasks are styled with red text and background to stand out. As soon as a task is moved to "Done", the overdue indicator automatically disappears.

### HTML5 Drag & Drop Implementation
We use the native Drag and Drop API for maximum compatibility and zero dependencies:

- `dragstart`: Adds visual feedback (opacity, rotation) and tracks the dragged element
- `dragover`: Prevents default, highlights the target column, and positions the card
- `dragleave`: Removes highlight from the column
- `drop`: Finalizes the card movement, updates the data model, and persists to LocalStorage

The `getDragAfterElement()` helper calculates where to insert the dragged card based on mouse position, enabling intuitive reordering.

## Performance

**Zero Dependency Architecture**: No frameworks, no libraries, no build tools. The entire application loads instantly because it's just 3 files totaling under 15KB. This demonstrates that vanilla JavaScript can deliver rich interactivity without the overhead of React, Vue, or jQuery.

Key performance benefits:
- Instant page load (no network requests for dependencies)
- Fast DOM manipulation using native APIs
- Minimal re-renders - only update what changed
- Efficient event delegation
- No bundle size, no parsing delay

## Technologies

- **HTML5**: Semantic markup, drag-and-drop API
- **CSS3**: Custom Properties (variables), CSS Grid, Flexbox
- **JavaScript (ES6+)**: Modules, arrow functions, template literals, destructuring
- **Web APIs**: LocalStorage, Date API

## Styling & Theming

All colors are defined as CSS custom properties in `:root`, making it simple to:
- Customize the color scheme for any brand
- Extend to additional themes (e.g., high contrast)
- Maintain consistency across components
- Implement dark mode with just one class addition

The color palette follows SaaS design best practices with subtle shadows, rounded corners, and accessible contrast ratios.

## Future Enhancements

- **User Authentication** - Secure login, multi-user boards, real-time sync
- **Sub-task Support** - Break down large tasks into checkable subtasks
- **Search & Tags** - Text search and flexible tagging system
- **Activity Log** - Track changes with timestamps and user attribution
- **Calendar View** - Visualize tasks on a calendar by due date
- **API Integration** - Connect to external tools (GitHub, Slack, Jira)
- **Export/Import** - JSON backup and bulk operations
- **Keyboard Shortcuts** - Power-user navigation
- **Markdown Support** - Rich text formatting in task descriptions

## License

MIT - Feel free to use this as a learning resource or starting point for your own projects!

---

Built with ❤️ using modern web standards. No frameworks required.

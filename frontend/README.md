# Todo App Frontend

Modern, responsive frontend for the Todo application built with vanilla JavaScript, HTML5, and CSS3.

## Features

✅ **Modern UI/UX**
- Clean, gradient background design
- Smooth animations and transitions
- Responsive layout for mobile and desktop
- Loading states and error handling

✅ **Functionality**
- Create todos with title and description
- Edit existing todos
- Mark todos as complete/incomplete
- Delete todos
- Filter todos (All, Active, Completed)
- Real-time statistics
- Relative timestamps

✅ **User Experience**
- Auto-focus on input fields
- Keyboard shortcuts (ESC to close modal)
- Confirmation dialogs for destructive actions
- Empty state messaging
- Error notifications with auto-dismiss

## File Structure

```
frontend/
├── index.html          # Main HTML structure
├── css/
│   └── styles.css     # Responsive CSS styling (10KB)
├── js/
│   └── app.js         # JavaScript logic & API calls (9KB)
└── README.md          # This file
```

## Quick Start

### Option 1: Open Directly
Simply open `index.html` in your web browser.

### Option 2: Use Python HTTP Server
```bash
cd frontend
python3 -m http.server 8000
```
Then visit: http://localhost:8000

### Option 3: Use Live Server (VS Code)
Install the Live Server extension and click "Go Live"

## Prerequisites

- Backend API must be running on http://localhost:5000
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Configuration

To change the API URL, edit `js/app.js`:

```javascript
const API_URL = 'http://localhost:5000/api';
```

## Features Breakdown

### 1. Add Todo Form
- Title input (required)
- Description textarea (optional)
- Submit button with icon

### 2. Filter Tabs
- All: Show all todos
- Active: Show incomplete todos
- Completed: Show completed todos

### 3. Todo List
- Checkbox to toggle completion
- Title and description display
- Relative timestamps
- Edit and delete buttons

### 4. Edit Modal
- Popup modal for editing
- Pre-filled with current values
- Save or cancel options

### 5. Statistics
- Total task count
- Completed task count
- Updates in real-time

## Responsive Design

### Desktop (> 768px)
- Full-width layout (max 800px)
- Side-by-side elements
- Hover effects

### Tablet (768px - 480px)
- Stacked layout
- Adjusted spacing
- Touch-friendly buttons

### Mobile (< 480px)
- Single column layout
- Larger touch targets
- Optimized font sizes

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## API Integration

The frontend communicates with the Flask backend using the Fetch API:

### Endpoints Used
- `GET /api/todos` - Fetch all todos
- `POST /api/todos` - Create new todo
- `PUT /api/todos/:id` - Update todo
- `DELETE /api/todos/:id` - Delete todo

### Error Handling
- Network errors display user-friendly messages
- Failed requests show error notifications
- Auto-retry not implemented (manual refresh required)

## Customization

### Colors
Edit CSS variables in `styles.css`:

```css
:root {
    --primary-color: #6366f1;
    --success-color: #10b981;
    --danger-color: #ef4444;
    /* ... more variables */
}
```

### Fonts
Change the Google Fonts import in `index.html`:

```html
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
```

## Performance

- Minimal dependencies (no frameworks)
- Optimized CSS with variables
- Efficient DOM manipulation
- Lazy loading not required (small app)

## Accessibility

- Semantic HTML elements
- ARIA labels where needed
- Keyboard navigation support
- Focus management in modals
- Color contrast compliance

## Known Limitations

- No offline support
- No data persistence in frontend
- No real-time updates (requires refresh)
- No pagination (all todos loaded at once)

## Future Enhancements

- [ ] Drag and drop reordering
- [ ] Due dates and reminders
- [ ] Categories/tags
- [ ] Search functionality
- [ ] Dark mode toggle
- [ ] Export to JSON/CSV
- [ ] Keyboard shortcuts for actions
- [ ] Undo/redo functionality

## Troubleshooting

### Issue: "Failed to load todos"
**Solution**: Ensure backend is running on http://localhost:5000

### Issue: CORS errors
**Solution**: Backend must have Flask-CORS enabled

### Issue: Todos not updating
**Solution**: Check browser console for errors, verify API responses

### Issue: Styling not loading
**Solution**: Verify file paths in index.html are correct

## Development

### Making Changes

1. Edit HTML in `index.html`
2. Edit styles in `css/styles.css`
3. Edit logic in `js/app.js`
4. Refresh browser to see changes

### Debugging

Open browser DevTools:
- Console: View errors and logs
- Network: Monitor API calls
- Elements: Inspect DOM and styles

## License

MIT

---

**Ready to use!** Just make sure the backend is running first.

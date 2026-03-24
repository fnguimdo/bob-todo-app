/**
 * ============================================================================
 * TODO APPLICATION - FRONTEND JAVASCRIPT
 * ============================================================================
 * 
 * This file contains all the JavaScript logic for the todo application.
 * It handles:
 * - Communication with the backend API
 * - User interface updates
 * - Event handling
 * - State management
 * 
 * LEARNING OBJECTIVES:
 * - Understand how to make API calls with Fetch
 * - Learn about async/await for handling asynchronous operations
 * - See how to manipulate the DOM (Document Object Model)
 * - Understand error handling in JavaScript
 * - Learn about event listeners and user interactions
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

/**
 * API_URL: The base URL for our backend API
 * 
 * This is where our Flask server is running. All API requests will be sent
 * to this address. If you deploy your backend to a different server, you'll
 * need to update this URL.
 * 
 * Example: If deployed to Heroku, it might be:
 * const API_URL = 'https://my-todo-app.herokuapp.com/api';
 */
const API_URL = 'http://localhost:5000/api';

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

/**
 * STATE: Application state variables
 * 
 * These variables store the current state of our application:
 * - todos: Array of all todo items fetched from the backend
 * - currentFilter: Which filter is active ('all', 'active', or 'completed')
 * 
 * WHY USE STATE?
 * Instead of constantly querying the DOM or backend, we keep a local copy
 * of our data. This makes the app faster and easier to manage.
 */
let todos = [];
let currentFilter = 'all';

// ============================================================================
// DOM ELEMENTS
// ============================================================================

/**
 * ELEMENTS: References to HTML elements
 * 
 * We store references to frequently used HTML elements in an object.
 * This is more efficient than using document.getElementById() every time.
 * 
 * WHY?
 * - Performance: We only query the DOM once
 * - Convenience: Easy to access elements throughout our code
 * - Organization: All element references in one place
 */
const elements = {
    // Form elements for adding new todos
    todoForm: document.getElementById('todo-form'),
    todoTitle: document.getElementById('todo-title'),
    todoDescription: document.getElementById('todo-description'),
    
    // Display elements
    todoList: document.getElementById('todo-list'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('error-message'),
    errorText: document.getElementById('error-text'),
    emptyState: document.getElementById('empty-state'),
    
    // Statistics elements
    totalCount: document.getElementById('total-count'),
    completedCount: document.getElementById('completed-count'),
    
    // Filter tabs
    filterTabs: document.querySelectorAll('.filter-tab'),
    
    // Edit modal elements
    editModal: document.getElementById('edit-modal'),
    editForm: document.getElementById('edit-form'),
    editTodoId: document.getElementById('edit-todo-id'),
    editTodoTitle: document.getElementById('edit-todo-title'),
    editTodoDescription: document.getElementById('edit-todo-description'),
    closeModal: document.getElementById('close-modal'),
    cancelEdit: document.getElementById('cancel-edit')
};

// ============================================================================
// API FUNCTIONS
// ============================================================================

/**
 * FETCH TODOS FROM BACKEND
 * 
 * This function retrieves all todos from the backend API.
 * 
 * ASYNC/AWAIT EXPLANATION:
 * - 'async' keyword: Marks this function as asynchronous
 * - 'await' keyword: Pauses execution until the promise resolves
 * - Why use it? Makes asynchronous code look and behave like synchronous code
 * 
 * FLOW:
 * 1. Show loading indicator
 * 2. Make HTTP GET request to backend
 * 3. Wait for response
 * 4. Parse JSON data
 * 5. Update local state
 * 6. Render todos on screen
 * 7. Hide loading indicator
 * 
 * ERROR HANDLING:
 * - try/catch block catches any errors that occur
 * - If error occurs, show user-friendly message
 * - Always hide loading indicator (in finally block would be better)
 */
async function fetchTodos() {
    try {
        // Show loading spinner to user
        showLoading();
        hideError();
        
        /**
         * FETCH API CALL
         * 
         * fetch() is a modern way to make HTTP requests in JavaScript
         * It returns a Promise that resolves to the Response object
         * 
         * The backticks (`) allow us to use template literals to insert
         * the API_URL variable into the string
         */
        const response = await fetch(`${API_URL}/todos`);
        
        /**
         * CHECK RESPONSE STATUS
         * 
         * response.ok is true if status code is 200-299
         * If not ok, we throw an error to jump to the catch block
         */
        if (!response.ok) throw new Error('Failed to fetch todos');
        
        /**
         * PARSE JSON RESPONSE
         * 
         * response.json() parses the JSON body of the response
         * It also returns a Promise, so we await it
         * 
         * Expected format from backend:
         * {
         *   "success": true,
         *   "todos": [...],
         *   "count": 5
         * }
         */
        const data = await response.json();
        
        /**
         * UPDATE LOCAL STATE
         * 
         * Store the todos array in our local state
         * The || [] ensures we always have an array, even if todos is undefined
         */
        todos = data.todos || [];
        
        /**
         * UPDATE USER INTERFACE
         * 
         * Now that we have the data, update what the user sees
         */
        renderTodos();      // Display todos on screen
        updateStats();      // Update task count statistics
        hideLoading();      // Hide loading spinner
        
    } catch (error) {
        /**
         * ERROR HANDLING
         * 
         * If anything goes wrong (network error, server error, etc.),
         * we catch it here and show a user-friendly message
         */
        console.error('Error fetching todos:', error);
        showError('Failed to load todos. Please check if the backend server is running.');
        hideLoading();
    }
}

/**
 * CREATE NEW TODO
 * 
 * Sends a POST request to create a new todo item
 * 
 * @param {string} title - The todo title (required)
 * @param {string} description - The todo description (optional)
 * @returns {Promise<Object>} The created todo object
 * 
 * HTTP METHOD: POST
 * - POST is used to create new resources
 * - We send data in the request body as JSON
 * 
 * ASYNC/AWAIT:
 * - We use async/await to handle the asynchronous API call
 * - This makes the code easier to read than using .then() chains
 */
async function createTodo(title, description) {
    try {
        /**
         * MAKE POST REQUEST
         * 
         * fetch() with options object:
         * - method: 'POST' tells the server we're creating something
         * - headers: Tells server we're sending JSON data
         * - body: The actual data, converted to JSON string
         */
        const response = await fetch(`${API_URL}/todos`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            /**
             * JSON.stringify() converts JavaScript object to JSON string
             * 
             * Before: { title: "Buy milk", description: "From store" }
             * After: '{"title":"Buy milk","description":"From store"}'
             */
            body: JSON.stringify({ title, description })
        });
        
        // Check if request was successful
        if (!response.ok) throw new Error('Failed to create todo');
        
        // Parse the response to get the new todo object
        const data = await response.json();
        
        /**
         * UPDATE LOCAL STATE
         * 
         * unshift() adds the new todo to the beginning of the array
         * This makes new todos appear at the top of the list
         * 
         * Alternative: todos.push(data.todo) would add to the end
         */
        todos.unshift(data.todo);
        
        // Update the UI to show the new todo
        renderTodos();
        updateStats();
        
        /**
         * CLEAR THE FORM
         * 
         * After successfully creating a todo, clear the input fields
         * and focus back on the title input for easy entry of next todo
         */
        elements.todoTitle.value = '';
        elements.todoDescription.value = '';
        elements.todoTitle.focus();
        
        // Return the created todo (useful if caller needs it)
        return data.todo;
        
    } catch (error) {
        /**
         * ERROR HANDLING
         * 
         * If creation fails, show error message and re-throw
         * Re-throwing allows the caller to also handle the error if needed
         */
        console.error('Error creating todo:', error);
        showError('Failed to create todo. Please try again.');
        throw error;
    }
}

/**
 * UPDATE EXISTING TODO
 * 
 * Sends a PUT request to update a todo's properties
 * 
 * @param {number} id - The ID of the todo to update
 * @param {Object} updates - Object containing fields to update
 * @returns {Promise<Object>} The updated todo object
 * 
 * HTTP METHOD: PUT
 * - PUT is used to update existing resources
 * - We send only the fields that need to be updated
 * 
 * EXAMPLE USAGE:
 * updateTodo(1, { title: "New title" })
 * updateTodo(2, { completed: true })
 * updateTodo(3, { title: "New", description: "Updated", completed: true })
 */
async function updateTodo(id, updates) {
    try {
        /**
         * MAKE PUT REQUEST
         * 
         * Similar to POST, but we use PUT method and include the ID in the URL
         * The backend will find the todo with this ID and update it
         */
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(updates)
        });
        
        if (!response.ok) throw new Error('Failed to update todo');
        
        const data = await response.json();
        
        /**
         * UPDATE LOCAL STATE
         * 
         * Find the todo in our local array and replace it with the updated version
         * 
         * findIndex() returns the index of the first element that matches
         * If not found, it returns -1
         */
        const index = todos.findIndex(t => t.id === id);
        if (index !== -1) {
            todos[index] = data.todo;
        }
        
        // Update the UI to reflect changes
        renderTodos();
        updateStats();
        
        return data.todo;
        
    } catch (error) {
        console.error('Error updating todo:', error);
        showError('Failed to update todo. Please try again.');
        throw error;
    }
}

/**
 * DELETE TODO
 * 
 * Sends a DELETE request to remove a todo
 * 
 * @param {number} id - The ID of the todo to delete
 * 
 * HTTP METHOD: DELETE
 * - DELETE is used to remove resources
 * - No body needed, just the ID in the URL
 * 
 * FLOW:
 * 1. Send DELETE request to backend
 * 2. Backend removes todo from database
 * 3. Remove todo from local state
 * 4. Update UI
 */
async function deleteTodo(id) {
    try {
        /**
         * MAKE DELETE REQUEST
         * 
         * DELETE requests typically don't have a body
         * The ID in the URL tells the server which resource to delete
         */
        const response = await fetch(`${API_URL}/todos/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Failed to delete todo');
        
        /**
         * UPDATE LOCAL STATE
         * 
         * filter() creates a new array with all elements that pass the test
         * Here, we keep all todos EXCEPT the one with the matching ID
         * 
         * Example:
         * Before: [{ id: 1 }, { id: 2 }, { id: 3 }]
         * After deleting id 2: [{ id: 1 }, { id: 3 }]
         */
        todos = todos.filter(t => t.id !== id);
        
        // Update UI to remove the deleted todo
        renderTodos();
        updateStats();
        
    } catch (error) {
        console.error('Error deleting todo:', error);
        showError('Failed to delete todo. Please try again.');
        throw error;
    }
}

/**
 * TOGGLE TODO COMPLETION STATUS
 * 
 * Convenience function to toggle a todo between complete and incomplete
 * 
 * @param {number} id - The ID of the todo to toggle
 * 
 * WHY A SEPARATE FUNCTION?
 * - Makes the code more readable
 * - Encapsulates the logic for toggling
 * - Easy to call from event handlers
 */
async function toggleTodoComplete(id) {
    /**
     * FIND THE TODO
     * 
     * find() returns the first element that matches the condition
     * If not found, returns undefined
     */
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    
    /**
     * TOGGLE COMPLETED STATUS
     * 
     * !todo.completed flips the boolean value
     * true becomes false, false becomes true
     */
    await updateTodo(id, { completed: !todo.completed });
}

// ============================================================================
// UI FUNCTIONS
// ============================================================================

/**
 * RENDER TODOS TO THE SCREEN
 * 
 * This function takes our todos array and converts it to HTML
 * that gets displayed on the page
 * 
 * DOM MANIPULATION:
 * - We use innerHTML to set the HTML content of an element
 * - We build HTML strings using template literals
 * - We use map() to transform each todo into HTML
 * 
 * SECURITY NOTE:
 * - We use escapeHtml() to prevent XSS attacks
 * - Never trust user input when inserting into HTML
 */
function renderTodos() {
    /**
     * GET FILTERED TODOS
     * 
     * Only show todos that match the current filter
     * (all, active, or completed)
     */
    const filteredTodos = getFilteredTodos();
    
    /**
     * HANDLE EMPTY STATE
     * 
     * If no todos match the filter, show empty state message
     */
    if (filteredTodos.length === 0) {
        elements.todoList.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
        return;
    }
    
    // Hide empty state if we have todos
    elements.emptyState.classList.add('hidden');
    
    /**
     * BUILD HTML FOR EACH TODO
     * 
     * map() transforms each todo object into an HTML string
     * join('') combines all strings into one
     * 
     * TEMPLATE LITERALS:
     * - Backticks (`) allow multi-line strings
     * - ${} allows inserting JavaScript expressions
     * - Makes building HTML much easier than string concatenation
     */
    elements.todoList.innerHTML = filteredTodos.map(todo => `
        <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
            <div class="todo-content">
                <!-- Checkbox for marking complete -->
                <div class="todo-checkbox ${todo.completed ? 'checked' : ''}" 
                     onclick="handleToggleComplete(${todo.id})">
                </div>
                
                <!-- Todo details -->
                <div class="todo-details">
                    <h3 class="todo-title">${escapeHtml(todo.title)}</h3>
                    
                    <!-- Only show description if it exists -->
                    ${todo.description ? `<p class="todo-description">${escapeHtml(todo.description)}</p>` : ''}
                    
                    <!-- Timestamp -->
                    <div class="todo-meta">
                        Created ${formatDate(todo.created_at)}
                    </div>
                </div>
                
                <!-- Action buttons -->
                <div class="todo-actions">
                    <button class="btn-icon" onclick="handleEdit(${todo.id})" title="Edit">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button class="btn-icon" onclick="handleDelete(${todo.id})" title="Delete">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
        </li>
    `).join('');
}

/**
 * GET FILTERED TODOS
 * 
 * Returns todos based on the current filter setting
 * 
 * @returns {Array} Filtered array of todos
 * 
 * FILTER LOGIC:
 * - 'all': Return all todos
 * - 'active': Return only incomplete todos
 * - 'completed': Return only completed todos
 * 
 * ARRAY FILTER METHOD:
 * - filter() creates a new array with elements that pass the test
 * - The test is the function we provide: t => !t.completed
 * - This is called a "predicate function"
 */
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            // Return todos where completed is false
            return todos.filter(t => !t.completed);
        case 'completed':
            // Return todos where completed is true
            return todos.filter(t => t.completed);
        default:
            // Return all todos
            return todos;
    }
}

/**
 * UPDATE STATISTICS DISPLAY
 * 
 * Updates the task count and completed count in the header
 * 
 * DOM MANIPULATION:
 * - textContent sets the text inside an element
 * - It's safer than innerHTML for plain text
 */
function updateStats() {
    const total = todos.length;
    
    /**
     * COUNT COMPLETED TODOS
     * 
     * filter() returns array of completed todos
     * .length gives us the count
     */
    const completed = todos.filter(t => t.completed).length;
    
    /**
     * UPDATE TEXT WITH PROPER GRAMMAR
     * 
     * Use ternary operator to show "task" or "tasks"
     * Syntax: condition ? valueIfTrue : valueIfFalse
     */
    elements.totalCount.textContent = `${total} ${total === 1 ? 'task' : 'tasks'}`;
    elements.completedCount.textContent = `${completed} completed`;
}

/**
 * SHOW LOADING INDICATOR
 * 
 * Shows spinner while data is being fetched
 * Hides other elements to avoid confusion
 */
function showLoading() {
    elements.loading.classList.remove('hidden');
    elements.todoList.classList.add('hidden');
    elements.emptyState.classList.add('hidden');
}

/**
 * HIDE LOADING INDICATOR
 * 
 * Hides spinner and shows todo list
 */
function hideLoading() {
    elements.loading.classList.add('hidden');
    elements.todoList.classList.remove('hidden');
}

/**
 * SHOW ERROR MESSAGE
 * 
 * Displays an error message to the user
 * Auto-dismisses after 5 seconds
 * 
 * @param {string} message - The error message to display
 * 
 * SETTIMEOUT:
 * - Executes a function after a delay
 * - 5000 milliseconds = 5 seconds
 * - Used here for auto-dismissing the error
 */
function showError(message) {
    elements.errorText.textContent = message;
    elements.errorMessage.classList.remove('hidden');
    
    /**
     * AUTO-DISMISS ERROR
     * 
     * setTimeout() schedules a function to run after a delay
     * Arrow function: () => hideError() is shorthand for function() { hideError(); }
     */
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * HIDE ERROR MESSAGE
 */
function hideError() {
    elements.errorMessage.classList.add('hidden');
}

/**
 * OPEN EDIT MODAL
 * 
 * Opens the modal dialog for editing a todo
 * Pre-fills the form with current todo data
 * 
 * @param {Object} todo - The todo object to edit
 */
function openEditModal(todo) {
    // Set form values to current todo data
    elements.editTodoId.value = todo.id;
    elements.editTodoTitle.value = todo.title;
    elements.editTodoDescription.value = todo.description || '';
    
    // Show the modal
    elements.editModal.classList.remove('hidden');
    
    // Focus on title input for immediate editing
    elements.editTodoTitle.focus();
}

/**
 * CLOSE EDIT MODAL
 * 
 * Closes the modal and resets the form
 */
function closeEditModal() {
    elements.editModal.classList.add('hidden');
    elements.editForm.reset();
}

// ============================================================================
// EVENT HANDLERS
// ============================================================================

/**
 * EVENT HANDLERS
 * 
 * These functions are called when user interacts with the UI
 * They're kept simple and delegate to other functions
 * 
 * WHY SEPARATE HANDLERS?
 * - Keeps code organized
 * - Makes it easy to add logging or analytics
 * - Allows for validation before calling API functions
 */

/**
 * Handle toggling todo completion
 */
async function handleToggleComplete(id) {
    await toggleTodoComplete(id);
}

/**
 * Handle editing a todo
 */
async function handleEdit(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        openEditModal(todo);
    }
}

/**
 * Handle deleting a todo
 * Shows confirmation dialog before deleting
 */
async function handleDelete(id) {
    /**
     * CONFIRM DIALOG
     * 
     * confirm() shows a browser dialog with OK/Cancel buttons
     * Returns true if user clicks OK, false if Cancel
     * 
     * This prevents accidental deletions
     */
    if (confirm('Are you sure you want to delete this task?')) {
        await deleteTodo(id);
    }
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

/**
 * EVENT LISTENERS
 * 
 * These connect user actions (clicks, form submissions) to our handler functions
 * 
 * addEventListener() syntax:
 * element.addEventListener('eventType', handlerFunction)
 */

/**
 * FORM SUBMISSION - Add New Todo
 * 
 * Listens for form submission (when user presses Enter or clicks Add button)
 */
elements.todoForm.addEventListener('submit', async (e) => {
    /**
     * PREVENT DEFAULT BEHAVIOR
     * 
     * e.preventDefault() stops the form from submitting normally
     * (which would reload the page)
     * 
     * We want to handle submission with JavaScript instead
     */
    e.preventDefault();
    
    /**
     * GET FORM VALUES
     * 
     * .value gets the current value of an input
     * .trim() removes whitespace from start and end
     */
    const title = elements.todoTitle.value.trim();
    const description = elements.todoDescription.value.trim();
    
    // Don't create todo if title is empty
    if (!title) return;
    
    // Create the todo
    await createTodo(title, description);
});

/**
 * FORM SUBMISSION - Edit Todo
 * 
 * Handles saving changes when editing a todo
 */
elements.editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    /**
     * GET FORM VALUES
     * 
     * parseInt() converts string to number
     * The ID is stored as a string in the hidden input
     */
    const id = parseInt(elements.editTodoId.value);
    const title = elements.editTodoTitle.value.trim();
    const description = elements.editTodoDescription.value.trim();
    
    if (!title) return;
    
    // Update the todo
    await updateTodo(id, { title, description });
    
    // Close the modal
    closeEditModal();
});

/**
 * MODAL CLOSE BUTTONS
 * 
 * Multiple ways to close the modal for better UX
 */
elements.closeModal.addEventListener('click', closeEditModal);
elements.cancelEdit.addEventListener('click', closeEditModal);

/**
 * CLICK OUTSIDE MODAL TO CLOSE
 * 
 * If user clicks the dark overlay (not the modal content), close modal
 */
elements.editModal.addEventListener('click', (e) => {
    /**
     * e.target is the element that was clicked
     * If it's the modal overlay (not the content), close modal
     */
    if (e.target === elements.editModal) {
        closeEditModal();
    }
});

/**
 * FILTER TAB CLICKS
 * 
 * Handle clicking on filter tabs (All, Active, Completed)
 * 
 * forEach() loops through all filter tabs
 */
elements.filterTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        /**
         * UPDATE ACTIVE TAB
         * 
         * 1. Remove 'active' class from all tabs
         * 2. Add 'active' class to clicked tab
         * 3. Update current filter
         * 4. Re-render todos with new filter
         */
        elements.filterTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        /**
         * dataset.filter accesses the data-filter attribute
         * <button data-filter="active"> → tab.dataset.filter = "active"
         */
        currentFilter = tab.dataset.filter;
        
        // Re-render with new filter
        renderTodos();
    });
});

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * ESCAPE HTML
 * 
 * Prevents XSS (Cross-Site Scripting) attacks by escaping HTML characters
 * 
 * @param {string} text - The text to escape
 * @returns {string} HTML-safe text
 * 
 * HOW IT WORKS:
 * 1. Create a temporary div element
 * 2. Set its textContent (which automatically escapes HTML)
 * 3. Get the innerHTML (which is now safe)
 * 
 * EXAMPLE:
 * Input: "<script>alert('hack')</script>"
 * Output: "<script>alert('hack')</script>"
 * 
 * WHY IMPORTANT?
 * - Prevents malicious code injection
 * - Essential security practice
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * FORMAT DATE
 * 
 * Converts ISO date string to human-readable relative time
 * 
 * @param {string} dateString - ISO date string from backend
 * @returns {string} Human-readable time (e.g., "2 hours ago")
 * 
 * EXAMPLES:
 * - "just now" (< 1 minute)
 * - "5 minutes ago"
 * - "2 hours ago"
 * - "3 days ago"
 * - "Jan 15, 2026" (> 7 days)
 */
function formatDate(dateString) {
    /**
     * CREATE DATE OBJECTS
     * 
     * new Date() creates a Date object
     * - With string: parses the date
     * - Without args: current date/time
     */
    const date = new Date(dateString);
    const now = new Date();
    
    /**
     * CALCULATE TIME DIFFERENCE
     * 
     * Subtracting dates gives milliseconds
     * We convert to minutes, hours, and days
     */
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);      // 60000 ms = 1 minute
    const diffHours = Math.floor(diffMs / 3600000);   // 3600000 ms = 1 hour
    const diffDays = Math.floor(diffMs / 86400000);   // 86400000 ms = 1 day
    
    /**
     * RETURN APPROPRIATE FORMAT
     * 
     * Use if statements to return the most appropriate format
     * Start with smallest unit and work up
     */
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    if (diffHours < 24) return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    if (diffDays < 7) return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    
    /**
     * FOR OLDER DATES, SHOW FULL DATE
     * 
     * toLocaleDateString() formats date according to locale
     * Options object specifies the format
     */
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// ============================================================================
// KEYBOARD SHORTCUTS
// ============================================================================

/**
 * KEYBOARD EVENT LISTENER
 * 
 * Listens for keyboard events on the entire document
 * Useful for global shortcuts
 */
document.addEventListener('keydown', (e) => {
    /**
     * ESCAPE KEY CLOSES MODAL
     * 
     * e.key is the key that was pressed
     * Check if modal is visible before closing
     */
    if (e.key === 'Escape' && !elements.editModal.classList.contains('hidden')) {
        closeEditModal();
    }
});

// ============================================================================
// INITIALIZATION
// ============================================================================

/**
 * INITIALIZE APPLICATION
 * 
 * This code runs when the page finishes loading
 * 
 * DOMContentLoaded EVENT:
 * - Fires when HTML is fully loaded and parsed
 * - Doesn't wait for images, stylesheets, etc.
 * - Perfect time to initialize our app
 * 
 * WHY WAIT FOR DOM?
 * - We need HTML elements to exist before we can access them
 * - If we run too early, getElementById() returns null
 */
document.addEventListener('DOMContentLoaded', () => {
    /**
     * INITIAL SETUP
     * 
     * 1. Fetch todos from backend
     * 2. Focus on title input for immediate use
     */
    fetchTodos();
    elements.todoTitle.focus();
});

// ============================================================================
// GLOBAL FUNCTION EXPOSURE
// ============================================================================

/**
 * MAKE FUNCTIONS GLOBALLY ACCESSIBLE
 * 
 * These functions are called from onclick attributes in HTML
 * We need to attach them to the window object to make them global
 * 
 * WHY?
 * - onclick="handleEdit(1)" looks for handleEdit on window object
 * - Without this, we'd get "handleEdit is not defined" error
 * 
 * ALTERNATIVE APPROACH:
 * - Use addEventListener instead of onclick attributes
 * - This would be more modern but requires more code
 */
window.handleToggleComplete = handleToggleComplete;
window.handleEdit = handleEdit;
window.handleDelete = handleDelete;

/**
 * ============================================================================
 * END OF FILE
 * ============================================================================
 * 
 * CONGRATULATIONS!
 * 
 * You've reached the end of the todo app JavaScript code.
 * 
 * KEY CONCEPTS COVERED:
 * ✅ Async/await for handling asynchronous operations
 * ✅ Fetch API for making HTTP requests
 * ✅ DOM manipulation for updating the UI
 * ✅ Event listeners for user interactions
 * ✅ Error handling with try/catch
 * ✅ Array methods (map, filter, find, etc.)
 * ✅ Template literals for building HTML
 * ✅ State management with variables
 * ✅ Security (XSS prevention)
 * ✅ User experience (loading states, confirmations)
 * 
 * NEXT STEPS:
 * - Try modifying the code to add new features
 * - Experiment with different UI behaviors
 * - Add more error handling
 * - Implement additional filters or sorting
 * 
 * Happy coding! 🚀
 */

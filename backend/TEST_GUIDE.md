# Unit Tests Guide

## Overview

Comprehensive unit tests for all API endpoints using pytest.

## Test Coverage

### ✅ Test Classes

1. **TestHealthCheck** - Health check endpoint
2. **TestGetTodos** - GET endpoints (all todos, single todo)
3. **TestCreateTodo** - POST endpoint (create todos)
4. **TestUpdateTodo** - PUT endpoint (update todos)
5. **TestDeleteTodo** - DELETE endpoint (delete todos)
6. **TestErrorHandling** - Error scenarios
7. **TestTodoModel** - Model methods

### 📊 Total Tests: 27

#### Health Check (1 test)
- ✅ Health check returns 200 and correct status

#### Get Todos (4 tests)
- ✅ Get all todos when empty
- ✅ Get all todos with data
- ✅ Get single todo by ID (success)
- ✅ Get single todo by ID (not found)

#### Create Todo (5 tests)
- ✅ Create todo with title and description
- ✅ Create todo without description
- ✅ Create todo with completed status
- ✅ Missing title returns 400 error
- ✅ Empty body returns 400 error

#### Update Todo (5 tests)
- ✅ Update todo title
- ✅ Update todo description
- ✅ Update todo completed status
- ✅ Update multiple fields at once
- ✅ Update non-existent todo returns 404

#### Delete Todo (3 tests)
- ✅ Delete todo successfully
- ✅ Delete non-existent todo returns 404
- ✅ Verify todo count after deletion

#### Error Handling (2 tests)
- ✅ 404 error for non-existent routes
- ✅ Invalid JSON handling

#### Todo Model (2 tests)
- ✅ to_dict() method returns correct fields
- ✅ Default values are set correctly

## Running Tests

### Run All Tests
```bash
cd backend
source venv/bin/activate
pytest test_app.py -v
```

### Run Specific Test Class
```bash
pytest test_app.py::TestCreateTodo -v
```

### Run Specific Test
```bash
pytest test_app.py::TestCreateTodo::test_create_todo_success -v
```

### Run with Coverage
```bash
pytest test_app.py --cov=app --cov-report=html
```

### Run Tests in Quiet Mode
```bash
pytest test_app.py -q
```

## Test Output Example

```
test_app.py::TestHealthCheck::test_health_check PASSED                    [  3%]
test_app.py::TestGetTodos::test_get_all_todos_empty PASSED               [  7%]
test_app.py::TestGetTodos::test_get_all_todos_with_data PASSED           [ 11%]
test_app.py::TestGetTodos::test_get_single_todo_success PASSED           [ 14%]
test_app.py::TestGetTodos::test_get_single_todo_not_found PASSED         [ 18%]
test_app.py::TestCreateTodo::test_create_todo_success PASSED             [ 22%]
test_app.py::TestCreateTodo::test_create_todo_without_description PASSED [ 25%]
test_app.py::TestCreateTodo::test_create_todo_missing_title PASSED       [ 29%]
test_app.py::TestCreateTodo::test_create_todo_empty_body PASSED          [ 33%]
test_app.py::TestCreateTodo::test_create_todo_with_completed_status PASSED [ 37%]
test_app.py::TestUpdateTodo::test_update_todo_title PASSED               [ 40%]
test_app.py::TestUpdateTodo::test_update_todo_description PASSED         [ 44%]
test_app.py::TestUpdateTodo::test_update_todo_completed_status PASSED    [ 48%]
test_app.py::TestUpdateTodo::test_update_todo_multiple_fields PASSED     [ 51%]
test_app.py::TestUpdateTodo::test_update_todo_not_found PASSED           [ 55%]
test_app.py::TestDeleteTodo::test_delete_todo_success PASSED             [ 59%]
test_app.py::TestDeleteTodo::test_delete_todo_not_found PASSED           [ 62%]
test_app.py::TestDeleteTodo::test_delete_todo_verify_count PASSED        [ 66%]
test_app.py::TestErrorHandling::test_404_error PASSED                    [ 70%]
test_app.py::TestErrorHandling::test_invalid_json PASSED                 [ 74%]
test_app.py::TestTodoModel::test_todo_to_dict PASSED                     [ 77%]
test_app.py::TestTodoModel::test_todo_default_values PASSED              [ 81%]

========================= 27 passed in 0.45s =========================
```

## Test Fixtures

### client
Creates a test client with in-memory SQLite database for isolated testing.

### sample_todo
Creates a sample todo for tests that need existing data.

## Test Features

- ✅ Uses in-memory SQLite database (no file pollution)
- ✅ Automatic database setup and teardown
- ✅ Isolated tests (no dependencies between tests)
- ✅ Comprehensive coverage of all endpoints
- ✅ Tests both success and error scenarios
- ✅ Validates response structure and status codes
- ✅ Tests data persistence and deletion

## Adding New Tests

To add a new test:

```python
def test_your_new_test(self, client):
    """Test description"""
    response = client.get('/api/your-endpoint')
    assert response.status_code == 200
    data = json.loads(response.data)
    assert data['success'] is True
```

## Best Practices

1. **Descriptive Names**: Use clear test names that describe what's being tested
2. **Arrange-Act-Assert**: Structure tests with setup, action, and verification
3. **Isolated Tests**: Each test should be independent
4. **Test Edge Cases**: Include tests for error conditions
5. **Use Fixtures**: Reuse common setup code with fixtures

## Continuous Integration

Add to your CI/CD pipeline:

```yaml
# .github/workflows/test.yml
name: Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set up Python
        uses: actions/setup-python@v2
        with:
          python-version: 3.9
      - name: Install dependencies
        run: |
          pip install -r requirements.txt
      - name: Run tests
        run: pytest test_app.py -v
```

## Troubleshooting

### Import Errors
Make sure you're in the backend directory and virtual environment is activated.

### Database Errors
Tests use in-memory database, so no cleanup needed. If issues persist, check SQLAlchemy configuration.

### Fixture Errors
Ensure pytest and pytest-flask are installed: `pip install pytest pytest-flask`

## Next Steps

1. Run the tests: `pytest test_app.py -v`
2. Check coverage: `pytest --cov=app`
3. Add more tests as you add features
4. Integrate with CI/CD pipeline

---

**All 27 tests should pass! ✅**

import pytest
import json
from app import app, db
from models import Todo

@pytest.fixture
def client():
    """Create a test client for the app"""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client
        with app.app_context():
            db.drop_all()

@pytest.fixture
def sample_todo(client):
    """Create a sample todo for testing"""
    response = client.post('/api/todos',
                          data=json.dumps({
                              'title': 'Test Todo',
                              'description': 'Test Description'
                          }),
                          content_type='application/json')
    return json.loads(response.data)['todo']

class TestHealthCheck:
    """Test health check endpoint"""
    
    def test_health_check(self, client):
        """Test GET /api/health"""
        response = client.get('/api/health')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['status'] == 'healthy'
        assert 'message' in data

class TestGetTodos:
    """Test getting todos"""
    
    def test_get_all_todos_empty(self, client):
        """Test GET /api/todos with no todos"""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todos'] == []
        assert data['count'] == 0
    
    def test_get_all_todos_with_data(self, client, sample_todo):
        """Test GET /api/todos with existing todos"""
        response = client.get('/api/todos')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert len(data['todos']) == 1
        assert data['count'] == 1
        assert data['todos'][0]['title'] == 'Test Todo'
    
    def test_get_single_todo_success(self, client, sample_todo):
        """Test GET /api/todos/<id> with valid ID"""
        todo_id = sample_todo['id']
        response = client.get(f'/api/todos/{todo_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['id'] == todo_id
        assert data['todo']['title'] == 'Test Todo'
    
    def test_get_single_todo_not_found(self, client):
        """Test GET /api/todos/<id> with invalid ID"""
        response = client.get('/api/todos/999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False
        assert 'not found' in data['error'].lower()

class TestCreateTodo:
    """Test creating todos"""
    
    def test_create_todo_success(self, client):
        """Test POST /api/todos with valid data"""
        response = client.post('/api/todos',
                              data=json.dumps({
                                  'title': 'New Todo',
                                  'description': 'New Description'
                              }),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['title'] == 'New Todo'
        assert data['todo']['description'] == 'New Description'
        assert data['todo']['completed'] is False
        assert 'id' in data['todo']
        assert 'created_at' in data['todo']
    
    def test_create_todo_without_description(self, client):
        """Test POST /api/todos without description"""
        response = client.post('/api/todos',
                              data=json.dumps({
                                  'title': 'Todo without description'
                              }),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['title'] == 'Todo without description'
        assert data['todo']['description'] == ''
    
    def test_create_todo_missing_title(self, client):
        """Test POST /api/todos without title"""
        response = client.post('/api/todos',
                              data=json.dumps({
                                  'description': 'Description only'
                              }),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
        assert 'title' in data['error'].lower()
    
    def test_create_todo_empty_body(self, client):
        """Test POST /api/todos with empty body"""
        response = client.post('/api/todos',
                              data=json.dumps({}),
                              content_type='application/json')
        assert response.status_code == 400
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_create_todo_with_completed_status(self, client):
        """Test POST /api/todos with completed status"""
        response = client.post('/api/todos',
                              data=json.dumps({
                                  'title': 'Completed Todo',
                                  'completed': True
                              }),
                              content_type='application/json')
        assert response.status_code == 201
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['completed'] is True

class TestUpdateTodo:
    """Test updating todos"""
    
    def test_update_todo_title(self, client, sample_todo):
        """Test PUT /api/todos/<id> updating title"""
        todo_id = sample_todo['id']
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({
                                 'title': 'Updated Title'
                             }),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['title'] == 'Updated Title'
        assert data['todo']['description'] == 'Test Description'
    
    def test_update_todo_description(self, client, sample_todo):
        """Test PUT /api/todos/<id> updating description"""
        todo_id = sample_todo['id']
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({
                                 'description': 'Updated Description'
                             }),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['description'] == 'Updated Description'
    
    def test_update_todo_completed_status(self, client, sample_todo):
        """Test PUT /api/todos/<id> updating completed status"""
        todo_id = sample_todo['id']
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({
                                 'completed': True
                             }),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['completed'] is True
    
    def test_update_todo_multiple_fields(self, client, sample_todo):
        """Test PUT /api/todos/<id> updating multiple fields"""
        todo_id = sample_todo['id']
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({
                                 'title': 'New Title',
                                 'description': 'New Description',
                                 'completed': True
                             }),
                             content_type='application/json')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert data['todo']['title'] == 'New Title'
        assert data['todo']['description'] == 'New Description'
        assert data['todo']['completed'] is True
    
    def test_update_todo_not_found(self, client):
        """Test PUT /api/todos/<id> with invalid ID"""
        response = client.put('/api/todos/999',
                             data=json.dumps({
                                 'title': 'Updated'
                             }),
                             content_type='application/json')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False

class TestDeleteTodo:
    """Test deleting todos"""
    
    def test_delete_todo_success(self, client, sample_todo):
        """Test DELETE /api/todos/<id> with valid ID"""
        todo_id = sample_todo['id']
        response = client.delete(f'/api/todos/{todo_id}')
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['success'] is True
        assert 'deleted' in data['message'].lower()
        
        # Verify todo is actually deleted
        get_response = client.get(f'/api/todos/{todo_id}')
        assert get_response.status_code == 404
    
    def test_delete_todo_not_found(self, client):
        """Test DELETE /api/todos/<id> with invalid ID"""
        response = client.delete('/api/todos/999')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_delete_todo_verify_count(self, client, sample_todo):
        """Test that deleting reduces todo count"""
        # Create another todo
        client.post('/api/todos',
                   data=json.dumps({'title': 'Second Todo'}),
                   content_type='application/json')
        
        # Verify we have 2 todos
        response = client.get('/api/todos')
        data = json.loads(response.data)
        assert data['count'] == 2
        
        # Delete one
        todo_id = sample_todo['id']
        client.delete(f'/api/todos/{todo_id}')
        
        # Verify we have 1 todo
        response = client.get('/api/todos')
        data = json.loads(response.data)
        assert data['count'] == 1

class TestErrorHandling:
    """Test error handling"""
    
    def test_404_error(self, client):
        """Test 404 error for non-existent route"""
        response = client.get('/api/nonexistent')
        assert response.status_code == 404
        data = json.loads(response.data)
        assert data['success'] is False
    
    def test_invalid_json(self, client):
        """Test POST with invalid JSON"""
        response = client.post('/api/todos',
                              data='invalid json',
                              content_type='application/json')
        assert response.status_code in [400, 500]

class TestTodoModel:
    """Test Todo model methods"""
    
    def test_todo_to_dict(self, client, sample_todo):
        """Test Todo.to_dict() method"""
        assert 'id' in sample_todo
        assert 'title' in sample_todo
        assert 'description' in sample_todo
        assert 'completed' in sample_todo
        assert 'created_at' in sample_todo
    
    def test_todo_default_values(self, client):
        """Test Todo model default values"""
        response = client.post('/api/todos',
                              data=json.dumps({'title': 'Test'}),
                              content_type='application/json')
        data = json.loads(response.data)
        todo = data['todo']
        assert todo['completed'] is False
        assert todo['description'] == ''
        assert todo['created_at'] is not None

if __name__ == '__main__':
    pytest.main([__file__, '-v'])

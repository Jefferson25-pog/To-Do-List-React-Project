import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Dropdown, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import { todoAPI } from '../services/api';
import TodoList from './ToDoList';
import '../styles/App.css';

const TodoLists = ({ activeTab, searchQuery }) => {
  const [todoLists, setTodoLists] = useState([]);
  const [filteredLists, setFilteredLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingList, setEditingList] = useState(null);
  const [editFormData, setEditFormData] = useState({
    title: '',
    description: ''
  });
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'title', 'taskCount'
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchTodoLists();
  }, []);

  useEffect(() => {
    filterAndSortLists();
  }, [todoLists, activeTab, searchQuery, sortBy]);

  const fetchTodoLists = async () => {
    try {
      setLoading(true);
      const response = await todoAPI.getTodoLists();
      setTodoLists(response.data);
      setError('');
    } catch (err) {
      setError('Failed to fetch todo lists. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const refreshLists = () => {
    setRefreshing(true);
    fetchTodoLists();
  };

  const filterAndSortLists = () => {
    let filtered = [...todoLists];

    // Apply status filter
    if (activeTab === 'incomplete') {
      filtered = filtered.filter(list => list.status === 'Incomplete');
    } else if (activeTab === 'completed') {
      filtered = filtered.filter(list => list.status === 'Completed');
    } else if (activeTab === 'empty') {
      filtered = filtered.filter(list => list.total_tasks_count === 0);
    }

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(list => 
        list.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (list.description && list.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.created_at) - new Date(a.created_at);
        case 'oldest':
          return new Date(a.created_at) - new Date(b.created_at);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'taskCount':
          return b.total_tasks_count - a.total_tasks_count;
        default:
          return 0;
      }
    });

    setFilteredLists(filtered);
  };

  const handleEditClick = (list) => {
    setEditingList(list);
    setEditFormData({
      title: list.title,
      description: list.description || ''
    });
    setShowEditModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      await todoAPI.updateTodoList(editingList.id, editFormData);
      setShowEditModal(false);
      refreshLists();
    } catch (err) {
      console.error('Update failed:', err);
    }
  };

  const handleDeleteList = async (id) => {
    if (window.confirm('Are you sure you want to delete this todo list?')) {
      try {
        await todoAPI.deleteTodoList(id);
        refreshLists();
      } catch (err) {
        console.error('Delete failed:', err);
      }
    }
  };

  const handleBulkDelete = async () => {
    const listsToDelete = filteredLists.filter(list => {
      if (activeTab === 'completed') return list.status === 'Completed';
      if (activeTab === 'empty') return list.total_tasks_count === 0;
      return false;
    });

    if (listsToDelete.length === 0) {
      alert('No lists match the current filter for bulk deletion.');
      return;
    }

    if (window.confirm(`Are you sure you want to delete ${listsToDelete.length} list${listsToDelete.length !== 1 ? 's' : ''}?`)) {
      try {
        await Promise.all(listsToDelete.map(list => todoAPI.deleteTodoList(list.id)));
        refreshLists();
      } catch (err) {
        console.error('Bulk delete failed:', err);
      }
    }
  };

  const getSortLabel = () => {
    switch (sortBy) {
      case 'newest': return 'Newest First';
      case 'oldest': return 'Oldest First';
      case 'title': return 'Title A-Z';
      case 'taskCount': return 'Most Tasks';
      default: return 'Sort By';
    }
  };

  const calculateStats = () => {
    const total = todoLists.length;
    const completed = todoLists.filter(list => list.status === 'Completed').length;
    const incomplete = todoLists.filter(list => list.status === 'Incomplete').length;
    const empty = todoLists.filter(list => list.total_tasks_count === 0).length;
    
    return { total, completed, incomplete, empty };
  };

  const stats = calculateStats();

  if (loading && !refreshing) {
    return (
      <div className="loading">
        <Spinner animation="border" role="status" variant="primary">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
        <p className="mt-3">Loading your todo lists...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="error-alert">
        <Alert.Heading>Error Loading Lists</Alert.Heading>
        <p>{error}</p>
        <div className="d-flex justify-content-end">
          <Button variant="outline-danger" onClick={refreshLists}>
            Retry
          </Button>
        </div>
      </Alert>
    );
  }

  return (
    <>
      {/* Controls Bar */}
      <div className="controls-bar mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
            <button 
              className="btn btn-outline-primary btn-sm"
              onClick={refreshLists}
              disabled={refreshing}
              title="Refresh lists"
            >
              {refreshing ? (
                <Spinner animation="border" size="sm" />
              ) : (
                <i className="bi bi-arrow-clockwise"></i>
              )}
            </button>
            
            <div className="stats-badges">
              <span className="badge bg-primary">
                <i className="bi bi-list-check me-1"></i>
                Total: {stats.total}
              </span>
              <span className="badge bg-success">
                <i className="bi bi-check-circle me-1"></i>
                Completed: {stats.completed}
              </span>
              <span className="badge bg-warning">
                <i className="bi bi-clock me-1"></i>
                Incomplete: {stats.incomplete}
              </span>
              <span className="badge bg-secondary">
                <i className="bi bi-inbox me-1"></i>
                Empty: {stats.empty}
              </span>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            {(activeTab === 'completed' || activeTab === 'empty') && (
              <button 
                className="btn btn-outline-danger btn-sm"
                onClick={handleBulkDelete}
                title="Delete all filtered lists"
              >
                <i className="bi bi-trash me-1"></i>
                Delete Filtered
              </button>
            )}
            
            <Dropdown show={showSortDropdown} onToggle={setShowSortDropdown}>
              <Dropdown.Toggle variant="outline-secondary" id="dropdown-sort">
                <i className="bi bi-sort-down me-1"></i>
                {getSortLabel()}
              </Dropdown.Toggle>
              <Dropdown.Menu>
                <Dropdown.Item onClick={() => setSortBy('newest')}>
                  <i className="bi bi-arrow-up me-2"></i>
                  Newest First
                </Dropdown.Item>
                <Dropdown.Item onClick={() => setSortBy('oldest')}>
                  <i className="bi bi-arrow-down me-2"></i>
                  Oldest First
                </Dropdown.Item>
                <Dropdown.Item onClick={() => setSortBy('title')}>
                  <i className="bi bi-sort-alpha-down me-2"></i>
                  Title A-Z
                </Dropdown.Item>
                <Dropdown.Item onClick={() => setSortBy('taskCount')}>
                  <i className="bi bi-list-ol me-2"></i>
                  Most Tasks
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="results-count mb-3">
        <span className="text-muted">
          Showing {filteredLists.length} of {todoLists.length} list{filteredLists.length !== 1 ? 's' : ''}
          {searchQuery && ` matching "${searchQuery}"`}
          {activeTab !== 'all' && ` (${activeTab})`}
        </span>
      </div>

      {/* Lists Grid */}
      {filteredLists.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <i className="bi bi-inbox"></i>
          </div>
          <h3>No Lists Found</h3>
          <p className="text-muted">
            {searchQuery ? 'No lists match your search.' : 'Create your first todo list to get started!'}
          </p>
          {searchQuery && (
            <button 
              className="btn btn-outline-secondary mt-2"
              onClick={() => window.location.reload()}
            >
              Clear Search
            </button>
          )}
        </div>
      ) : (
        <div className="lists-grid">
          {filteredLists.map((list) => (
            <TodoList
              key={list.id}
              list={list}
              onEdit={() => handleEditClick(list)}
              onDelete={() => handleDeleteList(list.id)}
              onListUpdated={refreshLists}
              searchQuery={searchQuery}
            />
          ))}
        </div>
      )}

      {/* Edit List Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Todo List</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleEditSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Title</Form.Label>
              <Form.Control
                type="text"
                value={editFormData.title}
                onChange={(e) => setEditFormData({
                  ...editFormData,
                  title: e.target.value
                })}
                required
                maxLength={30}
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editFormData.description}
                onChange={(e) => setEditFormData({
                  ...editFormData,
                  description: e.target.value
                })}
                maxLength={150}
              />
            </Form.Group>

            <div className="d-flex justify-content-end gap-2">
              <Button 
                variant="secondary" 
                onClick={() => setShowEditModal(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Save Changes
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </>
  );
};

export default TodoLists;
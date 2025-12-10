import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Badge } from 'react-bootstrap';
import { todoAPI } from '../services/api';
import Task from './Task';
import '../styles/App.css';

const TodoList = ({ list, onEdit, onDelete, onListUpdated, searchQuery }) => {
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCompleteAllModal, setShowCompleteAllModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '' });
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [filter, setFilter] = useState('all');

  // Check if list matches search query
  const matchesSearch = searchQuery ? 
    list.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (list.description && list.description.toLowerCase().includes(searchQuery.toLowerCase()))
    : true;

  if (!matchesSearch) {
    return null;
  }

  useEffect(() => {
    fetchTasks();
  }, [list.id]);

  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      const response = await todoAPI.getTasks(list.id);
      setTasks(response.data);
    } catch (err) {
      console.error('Failed to fetch tasks:', err);
    } finally {
      setLoadingTasks(false);
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTask.title.trim()) return;

    try {
      await todoAPI.createTask(list.id, newTask);
      setNewTask({ title: '', description: '' });
      setShowTaskModal(false);
      fetchTasks();
      onListUpdated();
    } catch (err) {
      console.error('Failed to add task:', err);
    }
  };

  const handleToggleTask = async (taskId) => {  // Remove 'completed' parameter
  try {
    // Get current task to determine new status
    const currentTask = tasks.find(task => task.id === taskId);
    if (!currentTask) return;
    
    // Toggle the completed status
    await todoAPI.updateTask(list.id, taskId, { 
      title: currentTask.title,
      description: currentTask.description || '',  // Send description too
      completed: !currentTask.completed 
    });
    
    fetchTasks();
    onListUpdated();
  } catch (err) {
    console.error('Failed to toggle task:', err);
  }
};

  const handleEditTask = (taskId) => {
    setEditingTaskId(taskId);
  };

  const handleSaveEdit = async (taskId, data) => {
    try {
      await todoAPI.updateTask(list.id, taskId, data);
      setEditingTaskId(null);
      fetchTasks();
      onListUpdated();
    } catch (err) {
      console.error('Failed to edit task:', err);
    }
  };

  const handleCancelEdit = () => {
    setEditingTaskId(null);
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await todoAPI.deleteTask(list.id, taskId);
      fetchTasks();
      onListUpdated();
    } catch (err) {
      console.error('Failed to delete task:', err);
    }
  };

  const handleMarkAllComplete = async () => {
    try {
      await todoAPI.markAllTasksComplete(list.id);
      setShowCompleteAllModal(false);
      fetchTasks();
      onListUpdated();
    } catch (err) {
      console.error('Failed to mark all complete:', err);
    }
  };

  const handleDeleteList = async () => {
    try {
      await todoAPI.deleteTodoList(list.id);
      setShowDeleteModal(false);
      onListUpdated();
    } catch (err) {
      console.error('Failed to delete list:', err);
    }
  };

  const calculateCompletionPercentage = () => {
    if (tasks.length === 0) return 0;
    const completedCount = tasks.filter(task => task.completed).length;
    return Math.round((completedCount / tasks.length) * 100);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  return (
    <div className="todo-list-card fade-in">
      <div className="list-header">
        <div className="d-flex align-items-center gap-2">
          <button 
            className="expand-btn"
            onClick={() => setIsExpanded(!isExpanded)}
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            <i className={`bi bi-chevron-${isExpanded ? 'down' : 'right'}`}></i>
          </button>
          <h3 
            className="list-title"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {list.title}
            {tasks.length > 0 && (
              <Badge bg={list.status === 'Completed' ? 'success' : 'warning'} className="ms-2">
                {list.status}
              </Badge>
            )}
          </h3>
        </div>
        <button 
          className="list-actions-dropdown"
          onClick={onEdit}
          title="Edit list"
        >
          <i className="bi bi-three-dots"></i>
        </button>
      </div>

      {list.description && (
        <p className="list-description">{list.description}</p>
      )}

      {isExpanded && (
        <>
          {/* List Stats */}
          <div className="list-stats">
            <div className="stat-item">
              <i className="bi bi-list-check"></i>
              <span>{tasks.length} tasks</span>
            </div>
            <div className="stat-item text-success">
              <i className="bi bi-check-circle"></i>
              <span>{tasks.filter(t => t.completed).length} completed</span>
            </div>
            <div className="stat-item text-warning">
              <i className="bi bi-clock"></i>
              <span>{tasks.filter(t => !t.completed).length} pending</span>
            </div>
            <div className="completion-percentage">
              {calculateCompletionPercentage()}%
            </div>
          </div>

          {/* Task Filter */}
          {tasks.length > 0 && (
            <div className="task-filters">
              <button 
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All ({tasks.length})
              </button>
              <button 
                className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending ({tasks.filter(t => !t.completed).length})
              </button>
              <button 
                className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed ({tasks.filter(t => t.completed).length})
              </button>
            </div>
          )}

          {/* Tasks Section */}
          <div className="tasks-section">
            <h4 className="tasks-title">Tasks</h4>
            
            {loadingTasks ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading tasks...</p>
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="tasks-list">
                {filteredTasks.map((task) => (
                  <Task
                    key={task.id}
                    task={task}
                    todoListId={list.id}
                    onToggle={handleToggleTask}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteTask}
                    isEditing={editingTaskId === task.id}
                    onSaveEdit={handleSaveEdit}
                    onCancelEdit={handleCancelEdit}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <i className="bi bi-inbox empty-state-icon"></i>
                <p>{filter === 'all' ? 'No tasks yet' : `No ${filter} tasks`}</p>
              </div>
            )}

            <button 
              className="add-task-btn"
              onClick={() => setShowTaskModal(true)}
            >
              <i className="bi bi-plus-circle"></i>
              Add New Task
            </button>
          </div>

          {/* Quick Actions */}
          {tasks.length > 0 && (
            <div className="quick-actions">
              <button 
                className="quick-btn complete-all-btn"
                onClick={() => setShowCompleteAllModal(true)}
                disabled={tasks.filter(t => !t.completed).length === 0}
              >
                <i className="bi bi-check-all"></i>
                Mark All Complete
              </button>
              <button 
                className="quick-btn delete-list-btn"
                onClick={() => setShowDeleteModal(true)}
              >
                <i className="bi bi-trash"></i>
                Delete List
              </button>
            </div>
          )}
        </>
      )}

      {/* Add Task Modal */}
      <Modal show={showTaskModal} onHide={() => setShowTaskModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Add Task to "{list.title}"</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleAddTask}>
            <Form.Group className="mb-3">
              <Form.Label>Task Title *</Form.Label>
              <Form.Control
                type="text"
                value={newTask.title}
                onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                placeholder="What needs to be done?"
                required
                autoFocus
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={newTask.description}
                onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                placeholder="Additional details (optional)"
              />
            </Form.Group>
            <div className="modal-footer">
              <Button variant="secondary" onClick={() => setShowTaskModal(false)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={!newTask.title.trim()}>
                Add Task
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Delete List Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Delete Todo List</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Are you sure you want to delete "<strong>{list.title}</strong>"?</p>
          {tasks.length > 0 && (
            <div className="alert alert-warning">
              This list contains {tasks.length} task{tasks.length !== 1 ? 's' : ''} that will also be deleted.
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDeleteList}>
            Delete List
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Mark All Complete Modal */}
      <Modal show={showCompleteAllModal} onHide={() => setShowCompleteAllModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Mark All Tasks Complete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Mark all {tasks.filter(t => !t.completed).length} pending tasks as complete?</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCompleteAllModal(false)}>
            Cancel
          </Button>
          <Button variant="success" onClick={handleMarkAllComplete}>
            Mark All Complete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default TodoList;
import React, { useState, useEffect } from 'react';
import { Form, Dropdown } from 'react-bootstrap';
import '../styles/App.css';

const Task = ({ 
  task, 
  todoListId,
  onToggle, 
  onEdit, 
  onDelete,
  isEditing,
  onSaveEdit,
  onCancelEdit
}) => {
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description
  });
  const [isHovered, setIsHovered] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    if (isEditing) {
      setEditData({
        title: task.title,
        description: task.description
      });
    }
  }, [isEditing, task]);

  const handleSave = () => {
    if (editData.title.trim()) {
      onSaveEdit(task.id, editData);
    }
  };

  const handleCancel = () => {
    setEditData({
      title: task.title,
      description: task.description
    });
    onCancelEdit();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    } else if (e.key === 'Escape') {
      handleCancel();
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (isEditing) {
    return (
      <div className="task-item editing" onMouseEnter={() => setIsHovered(true)} onMouseLeave={() => setIsHovered(false)}>
        <div className="d-flex flex-column w-100 gap-2">
          <div className="d-flex align-items-start gap-2">
            <div className="task-checkbox-placeholder">
              <i className="bi bi-pencil-square text-warning"></i>
            </div>
            <div className="flex-grow-1">
              <input
                type="text"
                className="form-control form-control-sm mb-2"
                value={editData.title}
                onChange={(e) => setEditData({...editData, title: e.target.value})}
                onKeyDown={handleKeyPress}
                placeholder="Task title"
                autoFocus
                maxLength={200}
              />
              <textarea
                className="form-control form-control-sm"
                rows="2"
                value={editData.description}
                onChange={(e) => setEditData({...editData, description: e.target.value})}
                onKeyDown={handleKeyPress}
                placeholder="Description (optional)"
                maxLength={500}
              />
            </div>
          </div>
          <div className="d-flex justify-content-between align-items-center">
            <small className="text-muted">
              {task.completed ? 'Completed' : 'Pending'} • Created {formatDate(task.created_at)}
            </small>
            <div className="d-flex gap-2">
              <button 
                className="btn btn-sm btn-success"
                onClick={handleSave}
                disabled={!editData.title.trim()}
                title="Save changes"
              >
                <i className="bi bi-check-lg"></i> Save
              </button>
              <button 
                className="btn btn-sm btn-secondary"
                onClick={handleCancel}
                title="Cancel editing"
              >
                <i className="bi bi-x-lg"></i> Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`task-item ${task.completed ? 'completed' : ''} ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="task-content">
        <div className="d-flex align-items-start">
          <Form.Check
            type="checkbox"
            id={`task-${task.id}`}
            className="task-checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            label=""
            title={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
          />
          <div className="flex-grow-1">
            <div 
              className={`task-text ${task.completed ? 'completed-text' : ''}`}
              onClick={() => onToggle(task.id)}
              style={{ cursor: 'pointer' }}
            >
              {task.title}
            </div>
            {task.description && (
              <p className="task-description text-muted mb-1 mt-1">
                {task.description}
              </p>
            )}
            <div className="task-meta">
              <small className="text-muted task-time">
                <i className="bi bi-calendar3 me-1"></i>
                {formatDate(task.created_at)}
                {task.updated_at !== task.created_at && (
                  <span className="ms-2">
                    <i className="bi bi-arrow-repeat me-1"></i>
                    Updated {formatDate(task.updated_at)}
                  </span>
                )}
              </small>
            </div>
          </div>
        </div>
      </div>
      
      <div className={`task-actions ${isHovered ? 'visible' : ''}`}>
        <Dropdown align="end">
          <Dropdown.Toggle variant="link" className="task-action-toggle">
            <i className="bi bi-three-dots-vertical"></i>
          </Dropdown.Toggle>
          
          <Dropdown.Menu>
            <Dropdown.Item 
              onClick={() => onEdit(task.id)}
              disabled={task.completed}
            >
              <i className="bi bi-pencil me-2"></i>
              Edit Task
            </Dropdown.Item>
            <Dropdown.Item 
              onClick={() => onToggle(task.id)}
            >
              <i className={`bi ${task.completed ? 'bi-x-circle' : 'bi-check-circle'} me-2`}></i>
              {task.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
            </Dropdown.Item>
            <Dropdown.Divider />
            <Dropdown.Item 
              onClick={() => setShowDeleteConfirm(true)}
              className="text-danger"
            >
              <i className="bi bi-trash me-2"></i>
              Delete Task
            </Dropdown.Item>
          </Dropdown.Menu>
        </Dropdown>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="delete-confirmation-overlay">
          <div className="delete-confirmation-modal">
            <div className="modal-header">
              <h5>Delete Task</h5>
              <button 
                type="button" 
                className="btn-close" 
                onClick={() => setShowDeleteConfirm(false)}
              ></button>
            </div>
            <div className="modal-body">
              <p>Are you sure you want to delete this task?</p>
              <div className="alert alert-warning">
                <i className="bi bi-exclamation-triangle me-2"></i>
                This action cannot be undone.
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </button>
              <button 
                className="btn btn-danger"
                onClick={() => {
                  onDelete(task.id);
                  setShowDeleteConfirm(false);
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Task;
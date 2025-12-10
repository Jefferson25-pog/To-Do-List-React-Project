import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { todoAPI } from '../services/api';
import '../styles/App.css';

const CreateTodoList = ({ show, onHide, onListCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      await todoAPI.createTodoList(formData);
      setFormData({
        title: '',
        description: ''
      });
      onHide();
      
      // Notify parent to refresh lists
      if (onListCreated) {
        onListCreated();
      }
    } catch (err) {
      const errorMessage = err.response?.data?.title?.[0] || 
                          err.response?.data?.detail || 
                          'Failed to create todo list';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({ title: '', description: '' });
    setError('');
    onHide();
  };

  return (
    <Modal show={show} onHide={handleCancel} backdrop="static" keyboard={false}>
      <Modal.Header closeButton>
        <Modal.Title>Create New Todo List</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {error}
            <button 
              type="button" 
              className="btn-close" 
              onClick={() => setError('')}
            ></button>
          </div>
        )}
        
        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Label>
              Title <span className="text-danger">*</span>
            </Form.Label>
            <Form.Control
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter list title"
              required
              autoFocus
              maxLength={30}
              disabled={loading}
            />
            <Form.Text className="text-muted">
              Maximum 30 characters
            </Form.Text>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Description</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Optional description"
              maxLength={150}
              disabled={loading}
            />
            <Form.Text className="text-muted">
              Maximum 150 characters
            </Form.Text>
          </Form.Group>

          <div className="d-flex justify-content-end gap-2">
            <Button 
              variant="secondary" 
              onClick={handleCancel}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              disabled={loading || !formData.title.trim()}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating...
                </>
              ) : (
                'Create List'
              )}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default CreateTodoList;
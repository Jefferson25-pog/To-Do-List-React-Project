import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { todoAPI, authAPI } from '../services/api';
import '../styles/App.css';

const CompletedListsPage = () => {
  const navigate = useNavigate();
  const [completedLists, setCompletedLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
    fetchCompletedLists();
  }, [navigate]);

  const fetchCompletedLists = async () => {
    try {
      setLoading(true);
      const response = await todoAPI.getCompletedTodoLists();
      setCompletedLists(response.data);
    } catch (err) {
      console.error('Failed to fetch completed lists:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await authAPI.logout({ refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
      navigate('/');
    }
  };

  const calculateCompletionDate = (list) => {
    // Find the latest completed task date
    const completedTasks = list.tasks.filter(task => task.completed);
    if (completedTasks.length > 0) {
      const latestDate = new Date(Math.max(...completedTasks.map(task => new Date(task.updated_at))));
      return latestDate.toLocaleDateString();
    }
    return 'N/A';
  };

  if (!user) {
    return (
      <div className="loading">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="main-container">
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg">
        <div className="container">
          <span className="navbar-brand">📝 TaskMaster Pro</span>
          
          <div className="d-flex align-items-center gap-3">
            <button 
              className="btn btn-outline-primary"
              onClick={() => navigate('/main')}
            >
              <i className="bi bi-arrow-left me-1"></i> Back to All Lists
            </button>
            <div className="user-info">
              <span className="username">Welcome, {user.username}</span>
              <button 
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container todo-lists-container">
        <div className="page-header">
          <h2 className="page-title">
            <i className="bi bi-check-circle-fill text-success me-2"></i>
            Completed Todo Lists
          </h2>
        </div>

        {loading ? (
          <div className="loading">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading completed lists...</p>
          </div>
        ) : completedLists.length === 0 ? (
          <div className="empty-state">
            <div className="empty-tasks-icon">
              <i className="bi bi-trophy" style={{fontSize: '4rem', color: '#ffc107'}}></i>
            </div>
            <h3>No Completed Lists Yet</h3>
            <p>Complete all tasks in a list to see it here!</p>
            <button 
              className="btn btn-primary mt-3"
              onClick={() => navigate('/main')}
            >
              Go to Your Lists
            </button>
          </div>
        ) : (
          <div className="lists-grid">
            {completedLists.map((list) => (
              <div key={list.id} className="todo-list-card completed-list">
                <div className="list-header">
                  <h3 className="list-title">{list.title}</h3>
                  <span className="list-status status-completed">
                    <i className="bi bi-check-circle me-1"></i> Completed
                  </span>
                </div>

                {list.description && (
                  <p className="list-description">{list.description}</p>
                )}

                <div className="completion-info mb-3">
                  <div className="row">
                    <div className="col-6">
                      <div className="completion-stat">
                        <i className="bi bi-check2-all text-success me-2"></i>
                        <span>{list.completed_tasks_count}/{list.total_tasks_count} tasks</span>
                      </div>
                    </div>
                    <div className="col-6 text-end">
                      <div className="completion-date">
                        <i className="bi bi-calendar-check me-2"></i>
                        Completed on {calculateCompletionDate(list)}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="tasks-section">
                  <h5 className="tasks-title">Completed Tasks</h5>
                  <ul className="tasks-list">
                    {list.tasks.map((task) => (
                      <li key={task.id} className="task-item completed">
                        <div className="task-content">
                          <span className="task-text completed-text">
                            <i className="bi bi-check-circle-fill text-success me-2"></i>
                            {task.title}
                          </span>
                          {task.description && (
                            <small className="text-muted d-block ms-4">
                              {task.description}
                            </small>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="list-actions">
                  <button 
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => navigate(`/main`)}
                  >
                    <i className="bi bi-eye me-1"></i> View Active
                  </button>
                  <button 
                    className="btn btn-outline-danger btn-sm"
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this completed list?')) {
                        // Implement delete
                        console.log('Delete list:', list.id);
                      }
                    }}
                  >
                    <i className="bi bi-trash me-1"></i> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompletedListsPage;
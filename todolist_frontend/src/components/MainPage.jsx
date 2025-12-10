import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TodoLists from './ToDoLists';
import CreateTodoList from './CreateToDoList';
import { authAPI } from '../services/api';
import '../styles/App.css';

const MainPage = () => {
  const navigate = useNavigate();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showStats, setShowStats] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }
    
    setUser(JSON.parse(userData));
  }, [navigate]);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refresh_token');
      if (refreshToken) {
        await authAPI.logout({ refresh: refreshToken });
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.clear();
      navigate('/');
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  const clearSearch = () => {
    setSearchQuery('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      clearSearch();
    }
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
      {/* Modern Navigation */}
      <nav className="navbar navbar-expand-lg">
        <div className="container">
          <div className="d-flex align-items-center gap-3">
            <button 
              className="navbar-toggler"
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <i className="bi bi-list"></i>
            </button>
            
            <div className="d-flex align-items-center gap-2">
              <div className="avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <span className="navbar-brand">TaskMaster</span>
            </div>
          </div>
          
          <div className={`collapse navbar-collapse ${isMenuOpen ? 'show' : ''}`}>
            {/* Navigation Tabs */}
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'all' ? 'active' : ''}`}
                  onClick={() => handleTabChange('all')}
                >
                  <i className="bi bi-grid-3x3-gap me-2"></i>
                  All Lists
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'incomplete' ? 'active' : ''}`}
                  onClick={() => handleTabChange('incomplete')}
                >
                  <i className="bi bi-clock me-2"></i>
                  Incomplete
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'completed' ? 'active' : ''}`}
                  onClick={() => handleTabChange('completed')}
                >
                  <i className="bi bi-check-circle me-2"></i>
                  Completed
                </button>
              </li>
              <li className="nav-item">
                <button 
                  className={`nav-link ${activeTab === 'empty' ? 'active' : ''}`}
                  onClick={() => handleTabChange('empty')}
                >
                  <i className="bi bi-inbox me-2"></i>
                  Empty
                </button>
              </li>
            </ul>
            
            {/* Search and User Actions */}
            <div className="d-flex align-items-center gap-3">
              
              <div className="user-info">
                <button 
                  className="btn btn-outline-primary btn-sm"
                  onClick={() => navigate('/completed')}
                  title="View completed lists"
                >
                  <i className="bi bi-trophy"></i>
                </button>
                <div className="dropdown">
                  <button 
                    className="btn btn-link dropdown-toggle d-flex align-items-center"
                    type="button"
                    data-bs-toggle="dropdown"
                  >
                    <span className="username">{user.username}</span>
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <button className="dropdown-item" onClick={() => setShowStats(!showStats)}>
                        <i className="bi bi-graph-up me-2"></i>
                        {showStats ? 'Hide Stats' : 'Show Stats'}
                      </button>
                    </li>
                    <li>
                      <button className="dropdown-item" onClick={() => navigate('/settings')}>
                        <i className="bi bi-gear me-2"></i>
                        Settings
                      </button>
                    </li>
                    <li><hr className="dropdown-divider" /></li>
                    <li>
                      <button className="dropdown-item text-danger" onClick={handleLogout}>
                        <i className="bi bi-box-arrow-right me-2"></i>
                        Logout
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Modern Main Content */}
      <div className="container todo-lists-container">
        {/* Enhanced Page Header */}
        <div className="page-header">
          <div>
            <h2 className="page-title">My Workspace</h2>
            <p className="page-subtitle">Organize, prioritize, and conquer your tasks</p>
            {searchQuery && (
              <div className="mt-2">
                <span className="badge bg-primary">
                  Search results for "{searchQuery}"
                </span>
              </div>
            )}
          </div>
          <div className="header-actions">
            <button 
              className="refresh-btn"
              onClick={() => window.location.reload()}
              title="Refresh"
            >
              <i className="bi bi-arrow-clockwise"></i>
            </button>
            <button 
              className="create-btn"
              onClick={() => setShowCreateModal(true)}
            >
              <i className="bi bi-plus-lg"></i>
              New List
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        {/* {showStats && (
          <div className="row mb-4">
            <div className="col-md-3 mb-3">
              <div className="stat-card">
                <i className="bi bi-list-check"></i>
                <div className="stat-card-content">
                  <h5>12</h5>
                  <small>Total Lists</small>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="stat-card">
                <i className="bi bi-check-circle"></i>
                <div className="stat-card-content">
                  <h5>8</h5>
                  <small>Completed</small>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="stat-card">
                <i className="bi bi-clock"></i>
                <div className="stat-card-content">
                  <h5>24</h5>
                  <small>Pending Tasks</small>
                </div>
              </div>
            </div>
            <div className="col-md-3 mb-3">
              <div className="stat-card">
                <i className="bi bi-lightning"></i>
                <div className="stat-card-content">
                  <h5>4</h5>
                  <small>Due Today</small>
                </div>
              </div>
            </div>
          </div>
        )} */}

        {/* Active Filters */}
        {(activeTab !== 'all' || searchQuery) && (
          <div className="active-filters mb-4">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <span className="text-muted">Filters:</span>
                {activeTab !== 'all' && (
                  <span className="filter-badge">
                    {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                    <button 
                      className="filter-remove"
                      onClick={() => setActiveTab('all')}
                    >
                      ×
                    </button>
                  </span>
                )}
                {searchQuery && (
                  <span className="filter-badge">
                    Search: "{searchQuery}"
                    <button 
                      className="filter-remove"
                      onClick={clearSearch}
                    >
                      ×
                    </button>
                  </span>
                )}
              </div>
              <button 
                className="btn btn-sm btn-link text-danger"
                onClick={() => {
                  setActiveTab('all');
                  clearSearch();
                }}
              >
                Clear all filters
              </button>
            </div>
          </div>
        )}

        {/* Todo Lists */}
        <TodoLists 
          activeTab={activeTab}
          searchQuery={searchQuery}
        />
      </div>

      {/* Create Todo List Modal */}
      <CreateTodoList 
        show={showCreateModal}
        onHide={() => setShowCreateModal(false)}
        onListCreated={() => {
          // List will refresh via prop in TodoLists
        }}
      />

      {/* Modern Footer */}
      <footer className="app-footer">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <div className="d-flex align-items-center gap-3">
                <div className="avatar">
                  ✓
                </div>
                <div>
                  <h5 className="mb-1">TaskMaster Pro</h5>
                  <p className="text-muted mb-0">Stay productive, stay organized</p>
                </div>
              </div>
            </div>
            <div className="col-md-6 text-md-end mt-3 mt-md-0">
              <div className="d-flex gap-3 justify-content-center justify-content-md-end">
                <a href="#" className="text-muted text-decoration-none">
                  <i className="bi bi-question-circle"></i>
                  Help
                </a>
                <a href="#" className="text-muted text-decoration-none">
                  <i className="bi bi-shield-check"></i>
                  Privacy
                </a>
                <a href="#" className="text-muted text-decoration-none">
                  <i className="bi bi-file-text"></i>
                  Terms
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Action Button */}
      <button 
        className="fab"
        onClick={() => setShowCreateModal(true)}
        title="Create new list"
      >
        <i className="bi bi-plus-lg"></i>
      </button>
    </div>
  );
};

export default MainPage;
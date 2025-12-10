import React from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/App.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      <div className="landing-card fade-in">
        <div className="d-flex flex-column align-items-center">
          <div className="mb-4">
            <div className="d-flex align-items-center justify-content-center gap-3 mb-3">
              <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '2rem' }}>
                ✓
              </div>
              <h1 className="landing-title">TaskMaster Pro</h1>
            </div>
            <p className="landing-subtitle">
              Organize your life, boost productivity, and achieve your goals with our beautiful, 
              intuitive todo list app. Everything you need to stay on top of your tasks.
            </p>
          </div>
          
          <div className="landing-buttons">
            <button 
              className="landing-btn landing-btn-primary"
              onClick={() => navigate('/login')}
            >
              <i className="bi bi-box-arrow-in-right me-2"></i>
              Login to Your Account
            </button>
            <button 
              className="landing-btn landing-btn-secondary"
              onClick={() => navigate('/signup')}
            >
              <i className="bi bi-person-plus me-2"></i>
              Create New Account
            </button>
          </div>

          <div className="features-grid">
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Unlimited Lists & Tasks</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Smart Task Management</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Progress Tracking</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Secure & Private</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Real-time Sync</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">✓</span>
              <span>Cross-platform</span>
            </div>
          </div>

          <div className="mt-5 text-center">
            <p className="text-muted mb-2">Trusted by thousands of productive people</p>
            <div className="d-flex justify-content-center gap-3">
              <div className="d-flex align-items-center">
                <i className="bi bi-star-fill text-warning me-1"></i>
                <span className="fw-semibold">4.8</span>
                <span className="text-muted ms-1">/ 5</span>
              </div>
              <div className="text-muted">•</div>
              <div className="d-flex align-items-center">
                <i className="bi bi-people-fill text-primary me-1"></i>
                <span className="fw-semibold">10K+</span>
                <span className="text-muted ms-1">Users</span>
              </div>
              <div className="text-muted">•</div>
              <div className="d-flex align-items-center">
                <i className="bi bi-check-circle-fill text-success me-1"></i>
                <span className="fw-semibold">500K+</span>
                <span className="text-muted ms-1">Tasks Completed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
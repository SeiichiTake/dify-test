import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
  const location = useLocation();

  const isWorkflowEditor = location.pathname.includes('/edit') || location.pathname.includes('/new');

  if (!isWorkflowEditor) {
    return null;
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <h3>Workflow</h3>
        <div className="sidebar-item">
          <span className="icon">📋</span>
          <span>Basic Info</span>
        </div>
        <div className="sidebar-item">
          <span className="icon">🔧</span>
          <span>Variables</span>
        </div>
      </div>
      
      <div className="sidebar-section">
        <h3>Nodes</h3>
        <div className="sidebar-item">
          <span className="icon">🚀</span>
          <span>Start</span>
        </div>
        <div className="sidebar-item">
          <span className="icon">🤖</span>
          <span>AI Model</span>
        </div>
        <div className="sidebar-item">
          <span className="icon">📝</span>
          <span>Text Process</span>
        </div>
        <div className="sidebar-item">
          <span className="icon">🔄</span>
          <span>Condition</span>
        </div>
        <div className="sidebar-item">
          <span className="icon">🏁</span>
          <span>End</span>
        </div>
      </div>
    </aside>
  );
};
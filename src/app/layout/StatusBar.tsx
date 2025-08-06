import React from 'react';
import { useLocation } from 'react-router-dom';
import './StatusBar.css';

export const StatusBar: React.FC = () => {
  const location = useLocation();

  const isWorkflowEditor = location.pathname.includes('/edit') || location.pathname.includes('/new');
  const isExecution = location.pathname.includes('/execution');

  if (!isWorkflowEditor && !isExecution) {
    return null;
  }

  return (
    <div className="status-bar">
      <div className="status-left">
        {isWorkflowEditor && (
          <>
            <span className="status-item">
              <span className="status-dot status-saved"></span>
              Saved
            </span>
            <span className="status-item">
              Nodes: 5
            </span>
          </>
        )}
        {isExecution && (
          <>
            <span className="status-item">
              <span className="status-dot status-running"></span>
              Running
            </span>
            <span className="status-item">
              Duration: 00:02:34
            </span>
          </>
        )}
      </div>
      <div className="status-right">
        <button type="button" className="status-button">
          {isWorkflowEditor ? 'Test Run' : 'Stop'}
        </button>
        <button type="button" className="status-button primary">
          {isWorkflowEditor ? 'Publish' : 'View Logs'}
        </button>
      </div>
    </div>
  );
};
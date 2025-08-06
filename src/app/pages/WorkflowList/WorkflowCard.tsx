import React from 'react';
import { Link } from 'react-router-dom';
import './WorkflowCard.css';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  lastModified: string;
  createdAt: string;
  runs: number;
}

interface WorkflowCardProps {
  workflow: Workflow;
}

export const WorkflowCard: React.FC<WorkflowCardProps> = ({ workflow }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published': return '#4caf50';
      case 'draft': return '#ff9800';
      case 'archived': return '#757575';
      default: return '#757575';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="workflow-card">
      <div className="card-header">
        <div className="card-title">
          <h3>{workflow.name}</h3>
          <span 
            className="status-badge"
            style={{ backgroundColor: getStatusColor(workflow.status) }}
          >
            {workflow.status}
          </span>
        </div>
        <div className="card-menu">
          <button className="menu-button">⋮</button>
        </div>
      </div>
      
      <div className="card-content">
        <p className="card-description">{workflow.description}</p>
        
        <div className="card-stats">
          <div className="stat">
            <span className="stat-label">Runs</span>
            <span className="stat-value">{workflow.runs}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Modified</span>
            <span className="stat-value">{formatDate(workflow.lastModified)}</span>
          </div>
        </div>
      </div>
      
      <div className="card-actions">
        <Link 
          to={`/workflows/${workflow.id}/edit`}
          className="action-button primary"
        >
          Edit
        </Link>
        <Link 
          to={`/execution/${workflow.id}`}
          className="action-button secondary"
        >
          Run
        </Link>
        <button className="action-button secondary">
          Clone
        </button>
      </div>
    </div>
  );
};
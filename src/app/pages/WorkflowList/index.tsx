import React, { useState } from 'react';
import { WorkflowCard } from './WorkflowCard';
import { CreateDialog } from './CreateDialog';
import './WorkflowList.css';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: 'draft' | 'published' | 'archived';
  lastModified: string;
  createdAt: string;
  runs: number;
}

const mockWorkflows: Workflow[] = [
  {
    id: '1',
    name: 'Content Generator',
    description: 'AI-powered content generation workflow with multiple processing steps',
    status: 'published',
    lastModified: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-10T14:20:00Z',
    runs: 245
  },
  {
    id: '2',
    name: 'Data Analyzer',
    description: 'Automated data analysis and reporting workflow',
    status: 'draft',
    lastModified: '2024-01-14T16:45:00Z',
    createdAt: '2024-01-12T09:15:00Z',
    runs: 12
  },
  {
    id: '3',
    name: 'Email Classifier',
    description: 'Smart email classification and routing system',
    status: 'published',
    lastModified: '2024-01-13T11:20:00Z',
    createdAt: '2024-01-08T13:30:00Z',
    runs: 89
  }
];

export const WorkflowList: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>(mockWorkflows);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [filter, setFilter] = useState<'all' | 'draft' | 'published' | 'archived'>('all');

  const filteredWorkflows = workflows.filter(workflow => 
    filter === 'all' || workflow.status === filter
  );

  const handleCreateWorkflow = (name: string, description: string) => {
    const newWorkflow: Workflow = {
      id: Date.now().toString(),
      name,
      description,
      status: 'draft',
      lastModified: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      runs: 0
    };
    setWorkflows([newWorkflow, ...workflows]);
    setShowCreateDialog(false);
  };

  return (
    <div className="workflow-list">
      <div className="list-header">
        <div className="header-left">
          <h1>Workflows</h1>
          <p>Manage your AI workflows and automations</p>
        </div>
        <button 
          className="create-button"
          onClick={() => setShowCreateDialog(true)}
        >
          + Create Workflow
        </button>
      </div>
      
      <div className="list-filters">
        <button 
          className={filter === 'all' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('all')}
        >
          All ({workflows.length})
        </button>
        <button 
          className={filter === 'draft' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('draft')}
        >
          Draft ({workflows.filter(w => w.status === 'draft').length})
        </button>
        <button 
          className={filter === 'published' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('published')}
        >
          Published ({workflows.filter(w => w.status === 'published').length})
        </button>
        <button 
          className={filter === 'archived' ? 'filter-button active' : 'filter-button'}
          onClick={() => setFilter('archived')}
        >
          Archived ({workflows.filter(w => w.status === 'archived').length})
        </button>
      </div>
      
      <div className="workflows-grid">
        {filteredWorkflows.map(workflow => (
          <WorkflowCard key={workflow.id} workflow={workflow} />
        ))}
      </div>
      
      {showCreateDialog && (
        <CreateDialog 
          onClose={() => setShowCreateDialog(false)}
          onCreate={handleCreateWorkflow}
        />
      )}
    </div>
  );
};
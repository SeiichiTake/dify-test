import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { ExecutionView } from './ExecutionView';
import { LogViewer } from './LogViewer';
import './Execution.css';

export const Execution: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState<'execution' | 'logs'>('execution');

  return (
    <div className="execution-page">
      <div className="execution-header">
        <h1>Workflow Execution</h1>
        <div className="execution-tabs">
          <button 
            className={activeTab === 'execution' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('execution')}
          >
            Execution View
          </button>
          <button 
            className={activeTab === 'logs' ? 'tab active' : 'tab'}
            onClick={() => setActiveTab('logs')}
          >
            Logs
          </button>
        </div>
      </div>
      
      <div className="execution-content">
        {activeTab === 'execution' ? (
          <ExecutionView workflowId={id} />
        ) : (
          <LogViewer workflowId={id} />
        )}
      </div>
    </div>
  );
};
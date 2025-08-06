import React, { useState, useEffect } from 'react';
import './ExecutionView.css';

interface ExecutionStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime?: string;
  endTime?: string;
  duration?: number;
  input?: any;
  output?: any;
  error?: string;
}

interface ExecutionViewProps {
  workflowId?: string;
}

export const ExecutionView: React.FC<ExecutionViewProps> = ({ workflowId }) => {
  const [steps, setSteps] = useState<ExecutionStep[]>([
    { id: '1', name: 'Start', status: 'completed', startTime: '2024-01-15T10:00:00Z', endTime: '2024-01-15T10:00:01Z', duration: 1 },
    { id: '2', name: 'AI Model Processing', status: 'running', startTime: '2024-01-15T10:00:01Z' },
    { id: '3', name: 'Text Processing', status: 'pending' },
    { id: '4', name: 'Output Generation', status: 'pending' },
    { id: '5', name: 'End', status: 'pending' }
  ]);

  const [executionStatus, setExecutionStatus] = useState<'running' | 'completed' | 'failed'>('running');

  useEffect(() => {
    const interval = setInterval(() => {
      setSteps(prevSteps => 
        prevSteps.map(step => {
          if (step.status === 'running') {
            return { ...step, duration: (step.duration || 0) + 1 };
          }
          return step;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return '✅';
      case 'running': return '⏳';
      case 'failed': return '❌';
      case 'pending': return '⚪';
      default: return '⚪';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return '#4caf50';
      case 'running': return '#ff9800';
      case 'failed': return '#f44336';
      case 'pending': return '#9e9e9e';
      default: return '#9e9e9e';
    }
  };

  const formatDuration = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="execution-view">
      <div className="execution-summary">
        <div className="summary-card">
          <h3>Execution Summary</h3>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-label">Status</span>
              <span className="stat-value" style={{ color: getStatusColor(executionStatus) }}>
                {executionStatus.toUpperCase()}
              </span>
            </div>
            <div className="stat">
              <span className="stat-label">Duration</span>
              <span className="stat-value">00:02:15</span>
            </div>
            <div className="stat">
              <span className="stat-label">Steps</span>
              <span className="stat-value">
                {steps.filter(s => s.status === 'completed').length} / {steps.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="execution-steps">
        <h3>Execution Steps</h3>
        <div className="steps-list">
          {steps.map((step, index) => (
            <div key={step.id} className={`step-item ${step.status}`}>
              <div className="step-indicator">
                <span className="step-icon">{getStatusIcon(step.status)}</span>
                <div className="step-line"></div>
              </div>
              <div className="step-content">
                <div className="step-header">
                  <h4>{step.name}</h4>
                  <div className="step-meta">
                    {step.startTime && (
                      <span className="step-time">
                        Started: {new Date(step.startTime).toLocaleTimeString()}
                      </span>
                    )}
                    {step.duration && (
                      <span className="step-duration">
                        Duration: {formatDuration(step.duration)}
                      </span>
                    )}
                  </div>
                </div>
                
                {step.status === 'running' && (
                  <div className="step-progress">
                    <div className="progress-bar">
                      <div className="progress-fill"></div>
                    </div>
                    <span className="progress-text">Processing...</span>
                  </div>
                )}
                
                {step.output && (
                  <div className="step-output">
                    <h5>Output:</h5>
                    <pre>{JSON.stringify(step.output, null, 2)}</pre>
                  </div>
                )}
                
                {step.error && (
                  <div className="step-error">
                    <h5>Error:</h5>
                    <pre>{step.error}</pre>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="execution-controls">
        <button className="control-button stop">Stop Execution</button>
        <button className="control-button restart">Restart</button>
        <button className="control-button export">Export Results</button>
      </div>
    </div>
  );
};
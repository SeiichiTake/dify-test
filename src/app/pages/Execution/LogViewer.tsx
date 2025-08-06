import React, { useState, useEffect } from 'react';
import './LogViewer.css';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error' | 'debug';
  message: string;
  details?: any;
}

interface LogViewerProps {
  workflowId?: string;
}

export const LogViewer: React.FC<LogViewerProps> = ({ workflowId }) => {
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: '1',
      timestamp: '2024-01-15T10:00:00.123Z',
      level: 'info',
      message: 'Workflow execution started',
      details: { workflowId: 'wf_123', userId: 'user_456' }
    },
    {
      id: '2',
      timestamp: '2024-01-15T10:00:01.456Z',
      level: 'info',
      message: 'Node "Start" completed successfully',
      details: { nodeId: 'node_1', duration: 1000 }
    },
    {
      id: '3',
      timestamp: '2024-01-15T10:00:02.789Z',
      level: 'debug',
      message: 'Processing AI model request',
      details: { model: 'gpt-3.5-turbo', tokens: 150 }
    },
    {
      id: '4',
      timestamp: '2024-01-15T10:00:15.321Z',
      level: 'warning',
      message: 'AI model response took longer than expected',
      details: { duration: 12000, expectedDuration: 5000 }
    },
    {
      id: '5',
      timestamp: '2024-01-15T10:00:16.654Z',
      level: 'error',
      message: 'Failed to process text transformation',
      details: { error: 'Invalid input format', nodeId: 'node_3' }
    }
  ]);

  const [filter, setFilter] = useState<'all' | 'info' | 'warning' | 'error' | 'debug'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);

  const filteredLogs = logs.filter(log => {
    const matchesFilter = filter === 'all' || log.level === filter;
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'info': return '#2196f3';
      case 'warning': return '#ff9800';
      case 'error': return '#f44336';
      case 'debug': return '#9e9e9e';
      default: return '#9e9e9e';
    }
  };

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'info': return 'ℹ️';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'debug': return '🔍';
      default: return '📝';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour12: false, 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit',
      fractionalSecondDigits: 3
    });
  };

  const clearLogs = () => {
    setLogs([]);
  };

  const downloadLogs = () => {
    const logData = logs.map(log => ({
      timestamp: log.timestamp,
      level: log.level,
      message: log.message,
      details: log.details
    }));
    
    const blob = new Blob([JSON.stringify(logData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workflow-logs-${workflowId || 'unknown'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="log-viewer">
      <div className="log-controls">
        <div className="log-filters">
          <button 
            className={filter === 'all' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('all')}
          >
            All ({logs.length})
          </button>
          <button 
            className={filter === 'info' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('info')}
          >
            Info ({logs.filter(l => l.level === 'info').length})
          </button>
          <button 
            className={filter === 'warning' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('warning')}
          >
            Warning ({logs.filter(l => l.level === 'warning').length})
          </button>
          <button 
            className={filter === 'error' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('error')}
          >
            Error ({logs.filter(l => l.level === 'error').length})
          </button>
          <button 
            className={filter === 'debug' ? 'filter-btn active' : 'filter-btn'}
            onClick={() => setFilter('debug')}
          >
            Debug ({logs.filter(l => l.level === 'debug').length})
          </button>
        </div>
        
        <div className="log-search">
          <input
            type="text"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="log-actions">
          <label className="auto-scroll-toggle">
            <input
              type="checkbox"
              checked={autoScroll}
              onChange={(e) => setAutoScroll(e.target.checked)}
            />
            Auto-scroll
          </label>
          <button className="action-btn" onClick={clearLogs}>Clear</button>
          <button className="action-btn" onClick={downloadLogs}>Download</button>
        </div>
      </div>
      
      <div className="log-content">
        {filteredLogs.length === 0 ? (
          <div className="no-logs">
            <span className="no-logs-icon">📝</span>
            <p>No logs match your current filters</p>
          </div>
        ) : (
          <div className="log-entries">
            {filteredLogs.map(log => (
              <div key={log.id} className={`log-entry ${log.level}`}>
                <div className="log-header">
                  <span className="log-level" style={{ color: getLevelColor(log.level) }}>
                    {getLevelIcon(log.level)} {log.level.toUpperCase()}
                  </span>
                  <span className="log-timestamp">{formatTimestamp(log.timestamp)}</span>
                </div>
                <div className="log-message">{log.message}</div>
                {log.details && (
                  <div className="log-details">
                    <pre>{JSON.stringify(log.details, null, 2)}</pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
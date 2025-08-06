import React, { useState } from 'react';
import './CreateDialog.css';

interface CreateDialogProps {
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
}

export const CreateDialog: React.FC<CreateDialogProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name.trim(), description.trim());
    }
  };

  return (
    <div className="dialog-overlay" onClick={onClose}>
      <div className="dialog-content" onClick={e => e.stopPropagation()}>
        <div className="dialog-header">
          <h2>Create New Workflow</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>
        
        <form onSubmit={handleSubmit} className="dialog-form">
          <div className="form-group">
            <label htmlFor="name">Workflow Name *</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter workflow name"
              required
              autoFocus
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter workflow description (optional)"
              rows={4}
            />
          </div>
          
          <div className="template-section">
            <h3>Start with a template</h3>
            <div className="template-grid">
              <div className="template-card">
                <div className="template-icon">🤖</div>
                <div className="template-info">
                  <div className="template-name">AI Chat</div>
                  <div className="template-description">Basic conversational AI workflow</div>
                </div>
              </div>
              <div className="template-card">
                <div className="template-icon">📝</div>
                <div className="template-info">
                  <div className="template-name">Content Generator</div>
                  <div className="template-description">Generate content from prompts</div>
                </div>
              </div>
              <div className="template-card">
                <div className="template-icon">🔄</div>
                <div className="template-info">
                  <div className="template-name">Data Processor</div>
                  <div className="template-description">Process and transform data</div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="dialog-actions">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="create-button" disabled={!name.trim()}>
              Create Workflow
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
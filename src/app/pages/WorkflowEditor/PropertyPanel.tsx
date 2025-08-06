import React, { useState } from 'react';
import './PropertyPanel.css';

interface PropertyPanelProps {
  nodeId: string | null;
  onClose: () => void;
}

export const PropertyPanel: React.FC<PropertyPanelProps> = ({ nodeId, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    prompt: '',
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 1000
  });

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!nodeId) return null;

  return (
    <div className="property-panel">
      <div className="panel-header">
        <h3>Node Properties</h3>
        <button className="close-button" onClick={onClose}>×</button>
      </div>
      
      <div className="panel-content">
        <div className="form-group">
          <label>Node Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="Enter node name"
          />
        </div>
        
        <div className="form-group">
          <label>Description</label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Enter node description"
            rows={3}
          />
        </div>
        
        <div className="form-group">
          <label>Prompt Template</label>
          <textarea
            value={formData.prompt}
            onChange={(e) => handleInputChange('prompt', e.target.value)}
            placeholder="Enter your prompt template here..."
            rows={6}
          />
        </div>
        
        <div className="form-group">
          <label>AI Model</label>
          <select
            value={formData.model}
            onChange={(e) => handleInputChange('model', e.target.value)}
          >
            <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
            <option value="gpt-4">GPT-4</option>
            <option value="claude-2">Claude 2</option>
            <option value="palm-2">PaLM 2</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Temperature</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={formData.temperature}
            onChange={(e) => handleInputChange('temperature', parseFloat(e.target.value))}
          />
          <span className="range-value">{formData.temperature}</span>
        </div>
        
        <div className="form-group">
          <label>Max Tokens</label>
          <input
            type="number"
            value={formData.maxTokens}
            onChange={(e) => handleInputChange('maxTokens', parseInt(e.target.value))}
            min="1"
            max="4000"
          />
        </div>
        
        <div className="form-group">
          <label>Variables</label>
          <div className="variable-list">
            <div className="variable-item">
              <input type="text" placeholder="Variable name" />
              <input type="text" placeholder="Default value" />
              <button className="remove-variable">×</button>
            </div>
            <button className="add-variable">+ Add Variable</button>
          </div>
        </div>
      </div>
      
      <div className="panel-footer">
        <button className="save-button">Save Changes</button>
        <button className="test-button">Test Node</button>
      </div>
    </div>
  );
};
import React from 'react';
import './NodePalette.css';

interface NodePaletteProps {
  onAddNode: (nodeType: string) => void;
}

const nodeTypes = [
  { type: 'start', icon: '🚀', title: 'Start', description: 'Entry point for workflow' },
  { type: 'ai-model', icon: '🤖', title: 'AI Model', description: 'LLM processing node' },
  { type: 'text-process', icon: '📝', title: 'Text Process', description: 'Text manipulation' },
  { type: 'condition', icon: '🔄', title: 'Condition', description: 'Conditional logic' },
  { type: 'end', icon: '🏁', title: 'End', description: 'Final output node' }
];

export const NodePalette: React.FC<NodePaletteProps> = ({ onAddNode }) => {
  return (
    <div className="node-palette">
      <h3>Node Palette</h3>
      <div className="palette-sections">
        <div className="palette-section">
          <h4>Basic Nodes</h4>
          <div className="node-list">
            {nodeTypes.map(node => (
              <div 
                key={node.type}
                className="palette-node"
                onClick={() => onAddNode(node.type)}
              >
                <div className="palette-node-icon">{node.icon}</div>
                <div className="palette-node-info">
                  <div className="palette-node-title">{node.title}</div>
                  <div className="palette-node-description">{node.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="palette-section">
          <h4>Advanced</h4>
          <div className="node-list">
            <div className="palette-node">
              <div className="palette-node-icon">🔌</div>
              <div className="palette-node-info">
                <div className="palette-node-title">API Call</div>
                <div className="palette-node-description">External API integration</div>
              </div>
            </div>
            <div className="palette-node">
              <div className="palette-node-icon">📊</div>
              <div className="palette-node-info">
                <div className="palette-node-title">Data Transform</div>
                <div className="palette-node-description">Transform data format</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
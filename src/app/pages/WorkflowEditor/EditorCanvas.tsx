import React, { useRef, useEffect, useState } from 'react';
import './EditorCanvas.css';

interface Node {
  id: string;
  type: string;
  x: number;
  y: number;
  data: any;
}

interface EditorCanvasProps {
  nodes: Node[];
  onNodeSelect: (nodeId: string) => void;
  selectedNode: string | null;
}

export const EditorCanvas: React.FC<EditorCanvasProps> = ({ 
  nodes, 
  onNodeSelect, 
  selectedNode 
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [draggedNode, setDraggedNode] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.preventDefault();
    setDraggedNode(nodeId);
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      setDragOffset({
        x: e.clientX - node.x,
        y: e.clientY - node.y
      });
    }
    onNodeSelect(nodeId);
  };

  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'start': return '🚀';
      case 'ai-model': return '🤖';
      case 'text-process': return '📝';
      case 'condition': return '🔄';
      case 'end': return '🏁';
      default: return '📋';
    }
  };

  const getNodeTitle = (type: string) => {
    switch (type) {
      case 'start': return 'Start';
      case 'ai-model': return 'AI Model';
      case 'text-process': return 'Text Process';
      case 'condition': return 'Condition';
      case 'end': return 'End';
      default: return 'Node';
    }
  };

  return (
    <div className="editor-canvas" ref={canvasRef}>
      <div className="canvas-grid"></div>
      {nodes.map(node => (
        <div
          key={node.id}
          className={`canvas-node ${selectedNode === node.id ? 'selected' : ''}`}
          style={{
            left: node.x,
            top: node.y
          }}
          onMouseDown={(e) => handleMouseDown(e, node.id)}
        >
          <div className="node-header">
            <span className="node-icon">{getNodeIcon(node.type)}</span>
            <span className="node-title">{getNodeTitle(node.type)}</span>
          </div>
          <div className="node-content">
            <div className="node-description">
              Configure {getNodeTitle(node.type)} settings
            </div>
          </div>
          <div className="node-connectors">
            <div className="connector input"></div>
            <div className="connector output"></div>
          </div>
        </div>
      ))}
      {nodes.length === 0 && (
        <div className="canvas-placeholder">
          <div className="placeholder-content">
            <span className="placeholder-icon">🎨</span>
            <h3>Start Building Your Workflow</h3>
            <p>Add nodes from the palette to create your AI workflow</p>
          </div>
        </div>
      )}
    </div>
  );
};
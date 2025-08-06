import React, { useState } from 'react';
import { EditorCanvas } from './EditorCanvas';
import { NodePalette } from './NodePalette';
import { PropertyPanel } from './PropertyPanel';
import './WorkflowEditor.css';

export const WorkflowEditor: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [nodes, setNodes] = useState<any[]>([]);
  const [showPropertyPanel, setShowPropertyPanel] = useState(false);

  const handleNodeSelect = (nodeId: string) => {
    setSelectedNode(nodeId);
    setShowPropertyPanel(true);
  };

  const handleAddNode = (nodeType: string) => {
    const newNode = {
      id: `node_${Date.now()}`,
      type: nodeType,
      x: 100,
      y: 100,
      data: {}
    };
    setNodes([...nodes, newNode]);
  };

  return (
    <div className="workflow-editor">
      <div className="editor-left">
        <NodePalette onAddNode={handleAddNode} />
      </div>
      <div className="editor-center">
        <EditorCanvas 
          nodes={nodes} 
          onNodeSelect={handleNodeSelect}
          selectedNode={selectedNode}
        />
      </div>
      {showPropertyPanel && (
        <div className="editor-right">
          <PropertyPanel 
            nodeId={selectedNode}
            onClose={() => setShowPropertyPanel(false)}
          />
        </div>
      )}
    </div>
  );
};
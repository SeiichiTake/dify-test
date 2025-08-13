import React, { useCallback, useMemo, useEffect, useRef } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Node,
  Edge,
  Connection,
  ConnectionMode,
  useReactFlow,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './CustomNode';
import { NodeTypeDefinition } from '../types/nodeTypes';
import { WorkflowAnalyzer, WorkflowNode, validateEdgeConnection } from '../utils/workflowAnalyzer';

interface WorkflowCanvasProps {
    nodes: WorkflowNode[];
    selectedNodeId: string | null;
    onNodeSelect: (nodeId: string) => void;
    onWorkflowNodesChange?: (nodes: WorkflowNode[]) => void;
    onEdgesChange?: (edges: Edge[]) => void;
}

const nodeTypes = {
  custom: CustomNode,
};

const WorkflowCanvasInner: React.FC<WorkflowCanvasProps> = ({
    nodes: workflowNodes,
    selectedNodeId,
    onNodeSelect,
    onWorkflowNodesChange,
    onEdgesChange,
}) => {
    const reactFlowWrapper = useRef<HTMLDivElement>(null);
    const { screenToFlowPosition } = useReactFlow();
    const initialNodes: Node[] = useMemo(() => 
        workflowNodes.map((node, index) => ({
            id: node.id,
            type: 'custom',
            position: { x: index * 250, y: 100 },
            data: { 
                name: node.name, 
                nodeType: node.type,
                properties: node.properties,
                isSelected: selectedNodeId === node.id,
                onSelect: onNodeSelect
            },
        })), 
        [workflowNodes, selectedNodeId, onNodeSelect]
    );

    const initialEdges: Edge[] = useMemo(() => {
        const edges: Edge[] = [];
        for (let i = 0; i < workflowNodes.length - 1; i++) {
            edges.push({
                id: `${workflowNodes[i].id}-${workflowNodes[i + 1].id}`,
                source: workflowNodes[i].id,
                target: workflowNodes[i + 1].id,
                type: 'smoothstep',
            });
        }
        return edges;
    }, [workflowNodes]);

    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChangeInternal] = useEdgesState(initialEdges);

    // エッジ変更時の自動更新処理
    const onEdgesChangeHandler = useCallback((changes: any) => {
        onEdgesChangeInternal(changes);
        
        // エッジが削除された場合、プロンプトを更新
        const hasDeletes = changes.some((change: any) => change.type === 'remove');
        if (hasDeletes && onWorkflowNodesChange) {
            // 削除後のエッジ状態を取得するために少し遅延
            setTimeout(() => {
                const currentEdges = edges.filter(edge => 
                    !changes.some((change: any) => change.type === 'remove' && change.id === edge.id)
                );
                const updatedNodes = WorkflowAnalyzer.updateWorkflowPrompts(workflowNodes, currentEdges);
                onWorkflowNodesChange(updatedNodes);
                
                // エッジ変更を親コンポーネントに通知
                if (onEdgesChange) {
                    onEdgesChange(currentEdges);
                }
            }, 100);
        } else {
            // 削除以外の変更の場合は即座に通知
            if (onEdgesChange) {
                onEdgesChange(edges);
            }
        }
    }, [onEdgesChangeInternal, edges, workflowNodes, onWorkflowNodesChange, onEdgesChange]);

    useEffect(() => {
        setNodes((nds) =>
            nds.map((node) => ({
                ...node,
                data: {
                    ...node.data,
                    isSelected: selectedNodeId === node.id,
                },
            }))
        );
    }, [selectedNodeId, setNodes]);

    const onConnect = useCallback(
        (params: Edge | Connection) => {
            // 型互換性チェック
            const sourceNode = nodes.find(n => n.id === params.source);
            const targetNode = nodes.find(n => n.id === params.target);
            
            if (sourceNode && targetNode) {
                const sourceNodeType = sourceNode.data?.nodeType || sourceNode.type;
                const targetNodeType = targetNode.data?.nodeType || targetNode.type;
                const sourceOutputId = params.sourceHandle || 'output';
                const targetInputId = params.targetHandle || 'input';
                
                const validation = validateEdgeConnection(
                    sourceNodeType,
                    sourceOutputId,
                    targetNodeType,
                    targetInputId,
                    sourceNode.data?.properties
                );
                
                if (!validation.valid) {
                    alert(`接続エラー: ${validation.error}`);
                    return;
                }
            }
            
            const newEdge = addEdge(params, edges);
            setEdges(newEdge);
            
            // エッジ変更を親コンポーネントに通知
            if (onEdgesChange) {
                onEdgesChange(newEdge);
            }
            
            // 新しい接続が作成されたら、ワークフローのプロンプトを自動更新
            if (onWorkflowNodesChange) {
                const updatedNodes = WorkflowAnalyzer.updateWorkflowPrompts(workflowNodes, newEdge);
                onWorkflowNodesChange(updatedNodes);
            }
        },
        [setEdges, edges, workflowNodes, onWorkflowNodesChange, onEdgesChange, nodes]
    );

    const onDragOver = useCallback((event: React.DragEvent) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    const onDrop = useCallback(
        (event: React.DragEvent) => {
            event.preventDefault();

            const nodeTypeData = event.dataTransfer.getData('application/reactflow');
            if (!nodeTypeData) return;

            const nodeType: NodeTypeDefinition = JSON.parse(nodeTypeData);
            const position = screenToFlowPosition({
                x: event.clientX,
                y: event.clientY,
            });

            const newNodeId = `${nodeType.id}_${Date.now()}`;
            const newNode: Node = {
                id: newNodeId,
                type: 'custom',
                position,
                data: {
                    name: nodeType.name,
                    nodeType: nodeType.id,
                    properties: { ...nodeType.defaultProperties },
                    isSelected: false,
                    onSelect: onNodeSelect,
                },
            };

            setNodes((nds) => nds.concat(newNode));

            // 親コンポーネントに変更を通知
            if (onWorkflowNodesChange) {
                const newWorkflowNode: WorkflowNode = {
                    id: newNodeId,
                    name: nodeType.name,
                    type: nodeType.id,
                    properties: { ...nodeType.defaultProperties }
                };
                onWorkflowNodesChange([...workflowNodes, newWorkflowNode]);
            }
        },
        [screenToFlowPosition, setNodes, onNodeSelect, onWorkflowNodesChange, workflowNodes]
    );

    return (
        <div 
            ref={reactFlowWrapper}
            style={{ width: '100%', height: '100%' }}
        >
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChangeHandler}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                nodeTypes={nodeTypes}
                connectionMode={ConnectionMode.Loose}
                fitView
            >
                <Controls />
                <MiniMap />
                <Background gap={12} size={1} />
            </ReactFlow>
        </div>
    );
};

const WorkflowCanvas: React.FC<WorkflowCanvasProps> = (props) => {
    return (
        <ReactFlowProvider>
            <WorkflowCanvasInner {...props} />
        </ReactFlowProvider>
    );
};

export default WorkflowCanvas;

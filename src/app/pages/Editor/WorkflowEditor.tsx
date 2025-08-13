import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import WorkflowCanvas from "./components/WorkflowCanvas";
import PropertyPanel from "./components/PropertyPanel";
import NodePalette from "./components/NodePalette";
import { NodeTypeDefinition } from "./types/nodeTypes";

// ... (interface definitions will go here)

const imageAnalysisTemplate = {
    nodes: [
        {
            id: "start_1",
            type: "start",
            name: "画像入力",
            properties: {
                inputType: "image",
                name: "画像入力",
            },
        },
        {
            id: "object_detection_1",
            type: "object_detection",
            name: "物体検出",
            properties: {
                model: "yolo_v8",
                confidence: 0.5,
            },
        },
        {
            id: "llm_summary",
            type: "llm",
            name: "結果要約",
            properties: {
                model: "gpt-4o",
                userPrompt:
                    "以下の検出結果を要約してください：\n\n{{object_detection_1.detections}}",
                outputType: "text",
            },
        },
        {
            id: "end_1",
            type: "end",
            name: "結果出力",
            properties: {
                outputFormat: "text",
            },
        },
    ],
};

const documentGenerationTemplate = {
    nodes: [
        {
            id: "start_1",
            type: "start",
            name: "テーマ入力",
            properties: {
                inputType: "text",
                name: "テーマ入力",
            },
        },
        {
            id: "llm_generate",
            type: "llm",
            name: "文書生成",
            properties: {
                model: "gpt-4o",
                userPrompt:
                    "テーマ {{start_1.output}} に基づき、文書構成の提案と要約ドキュメントを生成してください。",
                outputType: "text",
            },
        },
        {
            id: "end_1",
            type: "end",
            name: "文書出力",
            properties: {
                outputFormat: "text",
            },
        },
    ],
};

const conditionalProcessingTemplate = {
    nodes: [
        {
            id: "start_1",
            type: "start",
            name: "数値入力",
            properties: {
                inputType: "text",
                name: "数値入力",
            },
        },
        {
            id: "llm_feedback",
            type: "llm",
            name: "フィードバック生成",
            properties: {
                model: "gpt-4o",
                userPrompt:
                    "入力値 {{start_1.output}} が50より大きい場合は称賛し、それ以外の場合は改善提案をしてください。",
                outputType: "text",
            },
        },
        {
            id: "end_1",
            type: "end",
            name: "結果出力",
            properties: {
                outputFormat: "text",
            },
        },
    ],
};

const templates: { [key: string]: any } = {
    "image-analysis": imageAnalysisTemplate,
    "document-generation": documentGenerationTemplate,
    "conditional-processing": conditionalProcessingTemplate,
};

const WorkflowEditor: React.FC = () => {
    const { templateId } = useParams<{ templateId: string }>();
    const [workflow, setWorkflow] = useState<any>(null);
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [workflowEdges, setWorkflowEdges] = useState<any[]>([]);

    useEffect(() => {
        if (templateId) {
            setWorkflow(templates[templateId]);
            setSelectedNodeId(null);
        }
    }, [templateId]);

    const handleNodeSelect = (nodeId: string) => {
        setSelectedNodeId(nodeId);
    };

    const handleNodePropertyChange = (
        nodeId: string,
        propertyName: string,
        value: any
    ) => {
        setWorkflow((prev: any) => {
            const newNodes = prev.nodes.map((node: any) => {
                if (node.id === nodeId) {
                    return {
                        ...node,
                        properties: {
                            ...node.properties,
                            [propertyName]: value,
                        },
                    };
                }
                return node;
            });
            return { ...prev, nodes: newNodes };
        });
    };

    const handleWorkflowNodesChange = (newNodes: any[]) => {
        setWorkflow((prev: any) => ({
            ...prev,
            nodes: newNodes,
        }));
    };

    const handleEdgesChange = (newEdges: any[]) => {
        setWorkflowEdges(newEdges);
    };

    const handleNodeDragStart = (
        event: React.DragEvent,
        nodeType: NodeTypeDefinition
    ) => {
        event.dataTransfer.setData(
            "application/reactflow",
            JSON.stringify(nodeType)
        );
        event.dataTransfer.effectAllowed = "move";
    };

    if (!workflow) {
        return <div>テンプレートを読み込んでいます...</div>;
    }

    const selectedNode = workflow.nodes.find(
        (n: any) => n.id === selectedNodeId
    );

    const handleDeploy = () => {
        console.log("Deploying workflow:", JSON.stringify(workflow, null, 2));
        alert(
            "ワークフローがデプロイされました！\n（実際にはコンソールに設定が出力されます）"
        );
    };

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h3>
                    {templateId === "image-analysis"
                        ? "画像解析アプリ"
                        : templateId === "document-generation"
                        ? "資料作成アプリ"
                        : templateId === "conditional-processing"
                        ? "条件分岐アプリ"
                        : "ワークフロー"}{" "}
                    開発画面
                </h3>
                <button className="btn btn-success" onClick={handleDeploy}>
                    <i className="bi bi-cloud-arrow-up-fill me-2"></i>デプロイ
                </button>
            </div>
            <div
                className="d-flex"
                style={{ height: "80vh", overflow: "hidden" }}
            >
                <div style={{ width: "240px", flexShrink: 0 }}>
                    <NodePalette onDragStart={handleNodeDragStart} />
                </div>
                <div
                    className="flex-grow-1"
                    style={{ minWidth: 0, position: "relative" }}
                >
                    <WorkflowCanvas
                        nodes={workflow.nodes}
                        selectedNodeId={selectedNodeId}
                        onNodeSelect={handleNodeSelect}
                        onWorkflowNodesChange={handleWorkflowNodesChange}
                        onEdgesChange={handleEdgesChange}
                    />
                </div>
                <div style={{ width: "240px", flexShrink: 0 }}>
                    <PropertyPanel
                        selectedNode={selectedNode}
                        onNodePropertyChange={handleNodePropertyChange}
                        templateId={templateId}
                        allNodes={workflow.nodes}
                        edges={workflowEdges}
                    />
                </div>
            </div>
        </div>
    );
};

export default WorkflowEditor;

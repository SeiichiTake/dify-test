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
            name: "マルチ入力",
            properties: {
                name: "マルチ入力",
                inputs: [
                    {
                        id: "image_input",
                        name: "画像",
                        type: "image",
                        description: "解析する画像",
                        required: true
                    },
                    {
                        id: "description_input",
                        name: "説明文",
                        type: "string",
                        description: "画像の追加説明",
                        required: false
                    },
                    {
                        id: "pdf_document",
                        name: "参考資料",
                        type: "pdf",
                        description: "関連PDFドキュメント",
                        required: false
                    }
                ]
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
                    "接続された入力データを分析してください。\n\n" +
                    "画像解析に基づいた総合的な要約を生成してください。",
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
                name: "テーマ入力",
                inputs: [
                    {
                        id: "theme_input",
                        name: "テーマ",
                        type: "string",
                        description: "文書のテーマ",
                        required: true
                    }
                ]
            },
        },
        {
            id: "llm_generate",
            type: "llm",
            name: "文書生成",
            properties: {
                model: "gpt-4o",
                userPrompt:
                    "接続されたテーマに基づき、文書構成の提案と要約ドキュメントを生成してください。",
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

const meetingMinutesTemplate = {
    nodes: [
        {
            id: "start_1",
            type: "start",
            name: "会議内容入力",
            properties: {
                name: "会議内容入力",
                inputs: [
                    {
                        id: "meeting_transcript",
                        name: "会議内容",
                        type: "string",
                        description: "会議の書き起こしテキストや議論内容",
                        required: true
                    },
                    {
                        id: "meeting_info",
                        name: "会議情報",
                        type: "string",
                        description: "会議名、参加者、日時等の基本情報",
                        required: true
                    }
                ]
            },
        },
        {
            id: "minutes_formatter",
            type: "llm",
            name: "議事録整形",
            properties: {
                model: "gpt-4o",
                userPrompt: 
                    "以下の会議内容を構造化された議事録形式に整形してください：\n\n" +
                    "【整形要件】\n" +
                    "1. 議題ごとに内容を整理\n" +
                    "2. 決定事項を明確にマーク\n" +
                    "3. アクションアイテムを抽出\n" +
                    "4. 次回までの宿題があれば整理\n" +
                    "5. 参加者の発言を適切に要約\n" +
                    "6. 読みやすい構造で出力\n\n" +
                    "接続された会議データを基に、プロフェッショナルな議事録を作成してください。",
                outputType: "text",
            },
        },
        {
            id: "end_1",
            type: "end",
            name: "議事録出力",
            properties: {
                outputFormat: "text",
            },
        },
    ],
};

const templates: { [key: string]: any } = {
    "image-analysis": imageAnalysisTemplate,
    "document-generation": documentGenerationTemplate,
    "meeting-minutes": meetingMinutesTemplate,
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

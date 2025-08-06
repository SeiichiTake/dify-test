import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import WorkflowCanvas from "./components/WorkflowCanvas";
import PropertyPanel from "./components/PropertyPanel";

// ... (interface definitions will go here)

const imageAnalysisTemplate = {
    nodes: [
        {
            id: "input",
            type: "input",
            name: "入力",
            properties: { inputType: "image-file" },
        },
        {
            id: "model",
            type: "model",
            name: "物体検出モデル",
            properties: { modelName: "yolov8" },
        },
        {
            id: "output",
            type: "output",
            name: "出力",
            properties: { outputType: "image-bbox" },
        },
    ],
};

const documentGenerationTemplate = {
    nodes: [
        {
            id: "input",
            type: "input",
            name: "入力",
            properties: { inputType: "text" },
        },
        {
            id: "model",
            type: "model",
            name: "大規模言語モデル",
            properties: { modelName: "claude-3-sonnet", prompt: "" },
        },
        {
            id: "output",
            type: "output",
            name: "出力",
            properties: { outputType: "markdown" },
        },
    ],
};

const templates: { [key: string]: any } = {
    "image-analysis": imageAnalysisTemplate,
    "document-generation": documentGenerationTemplate,
};

const WorkflowEditor: React.FC = () => {
    const { templateId } = useParams<{ templateId: string }>();
    const [workflow, setWorkflow] = useState<any>(null);
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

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
                        : "資料作成アプリ"}{" "}
                    開発画面
                </h3>
                <button className="btn btn-success" onClick={handleDeploy}>
                    <i className="bi bi-cloud-arrow-up-fill me-2"></i>デプロイ
                </button>
            </div>
            <div className="row g-0" style={{ height: "75vh" }}>
                <div className="col-md-9">
                    <WorkflowCanvas
                        nodes={workflow.nodes}
                        selectedNodeId={selectedNodeId}
                        onNodeSelect={handleNodeSelect}
                    />
                </div>
                <div className="col-md-3">
                    <PropertyPanel
                        selectedNode={selectedNode}
                        onNodePropertyChange={handleNodePropertyChange}
                        templateId={templateId}
                    />
                </div>
            </div>
        </div>
    );
};

export default WorkflowEditor;

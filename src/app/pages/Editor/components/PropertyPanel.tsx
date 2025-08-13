import React, { useMemo } from "react";
import PropertyEditor from "./PropertyEditor";
import StartNodeInputsEditor from "./StartNodeInputsEditor";
import { getNodeTypeById, getNodeOutputs, NodeTypeDefinition, StartNodeInput } from "../types/nodeTypes";
import {
    WorkflowAnalyzer,
    WorkflowNode,
    validateEdgeConnection,
    isTypeCompatible,
} from "../utils/workflowAnalyzer";
import { Edge } from "reactflow";

interface PropertyPanelProps {
    selectedNode: WorkflowNode | null;
    onNodePropertyChange: (
        nodeId: string,
        propertyName: string,
        value: any
    ) => void;
    templateId: string | undefined;
    allNodes?: WorkflowNode[]; // フロー内の全ノードを渡して変数を取得
    edges?: Edge[]; // エッジ情報も必要
}

// Separate functional components for rendering options
const ImageAnalysisOptions: React.FC<{
    node: WorkflowNode;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}> = ({ node, onChange }) => {
    switch (node.type) {
        case "input":
            return (
                <div className="mb-3">
                    <label htmlFor="inputType" className="form-label">
                        入力形式
                    </label>
                    <select
                        id="inputType"
                        name="inputType"
                        className="form-select"
                        value={node.properties.inputType}
                        onChange={onChange}
                    >
                        <option value="image-file">画像ファイル</option>
                        <option value="video-file">動画ファイル</option>
                        <option value="camera-stream">カメラストリーム</option>
                    </select>
                </div>
            );
        case "model":
            return (
                <div className="mb-3">
                    <label htmlFor="modelName" className="form-label">
                        物体検出モデル
                    </label>
                    <select
                        id="modelName"
                        name="modelName"
                        className="form-select"
                        value={node.properties.modelName}
                        onChange={onChange}
                    >
                        <option value="yolov8">YOLOv8</option>
                        <option value="efficientdet">EfficientDet</option>
                        <option value="ssd">SSD</option>
                        <option value="faster-rcnn">Faster R-CNN</option>
                    </select>
                </div>
            );
        case "output":
            return (
                <div className="mb-3">
                    <label htmlFor="outputType" className="form-label">
                        出力形式
                    </label>
                    <select
                        id="outputType"
                        name="outputType"
                        className="form-select"
                        value={node.properties.outputType}
                        onChange={onChange}
                    >
                        <option value="image-bbox">
                            バウンディングボックス付き画像
                        </option>
                        <option value="json">JSON (検出結果)</option>
                        <option value="cropped-images">切り抜き画像</option>
                    </select>
                </div>
            );
        default:
            return null;
    }
};

const DocumentGenerationOptions: React.FC<{
    node: WorkflowNode;
    onChange: (
        e: React.ChangeEvent<HTMLSelectElement | HTMLTextAreaElement>
    ) => void;
}> = ({ node, onChange }) => {
    switch (node.type) {
        case "input":
            return (
                <div className="mb-3">
                    <label htmlFor="inputType" className="form-label">
                        入力形式
                    </label>
                    <select
                        id="inputType"
                        name="inputType"
                        className="form-select"
                        value={node.properties.inputType}
                        onChange={onChange}
                    >
                        <option value="text">プレーンテキスト</option>
                        <option value="markdown">Markdown</option>
                        <option value="url">WebページのURL</option>
                    </select>
                </div>
            );
        case "model":
            return (
                <>
                    <div className="mb-3">
                        <label htmlFor="modelName" className="form-label">
                            大規模言語モデル
                        </label>
                        <select
                            id="modelName"
                            name="modelName"
                            className="form-select"
                            value={node.properties.modelName}
                            onChange={onChange}
                        >
                            <option value="gpt-4-turbo">
                                GPT-4 Turbo (高性能)
                            </option>
                            <option value="claude-3-sonnet">
                                Claude 3 Sonnet (バランス)
                            </option>
                            <option value="gemini-1.5-pro">
                                Gemini 1.5 Pro (長文対応)
                            </option>
                            <option value="gpt-3.5-turbo">
                                GPT-3.5 Turbo (高速)
                            </option>
                        </select>
                    </div>
                    <div className="mb-3">
                        <label htmlFor="prompt" className="form-label">
                            プロンプト
                        </label>
                        <textarea
                            id="prompt"
                            name="prompt"
                            className="form-control"
                            rows={5}
                            value={node.properties.prompt || ""}
                            onChange={onChange}
                        ></textarea>
                        <small className="form-text text-muted">
                            AIにどのようなことを指示するかを自由に入力してください。
                        </small>
                    </div>
                </>
            );
        case "output":
            return (
                <div className="mb-3">
                    <label htmlFor="outputType" className="form-label">
                        出力形式
                    </label>
                    <select
                        id="outputType"
                        name="outputType"
                        className="form-select"
                        value={node.properties.outputType}
                        onChange={onChange}
                    >
                        <option value="markdown">Markdown</option>
                        <option value="pdf">PDF</option>
                        <option value="text">プレーンテキスト</option>
                    </select>
                </div>
            );
        default:
            return null;
    }
};

const PropertyPanel: React.FC<PropertyPanelProps> = ({
    selectedNode,
    onNodePropertyChange,
    templateId,
    allNodes = [],
    edges = [],
}) => {
    const nodeDefinition = useMemo(() => {
        if (!selectedNode) return null;
        return getNodeTypeById(selectedNode.type);
    }, [selectedNode]);

    const availableVariables = useMemo(() => {
        if (!selectedNode || !allNodes || !edges) return [];
        const variables: string[] = [];
        const incomingEdges = edges.filter(
            (edge) => edge.target === selectedNode.id
        );
        incomingEdges.forEach((edge) => {
            const sourceNode = allNodes.find((node) => node.id === edge.source);
            if (sourceNode) {
                const sourceOutputs = getNodeOutputs(sourceNode.type, sourceNode.properties);
                if (sourceOutputs && sourceOutputs.length > 0) {
                    // エッジで明示的に接続された出力のみを追加
                    const outputId = edge.sourceHandle || sourceOutputs[0].id;
                    const variableName = `${sourceNode.id}.${outputId}`;
                    if (variables.indexOf(variableName) === -1) {
                        variables.push(variableName);
                    }
                } else {
                    variables.push(`${sourceNode.id}.output`);
                }
            }
        });
        return [...new Set(variables)];
    }, [selectedNode, allNodes, edges]);

    const handlePropertyChange = (propertyId: string, value: any) => {
        if (selectedNode) {
            onNodePropertyChange(selectedNode.id, propertyId, value);
        }
    };
    const handleLegacyInputChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >
    ) => {
        if (selectedNode) {
            onNodePropertyChange(
                selectedNode.id,
                e.target.name,
                e.target.value
            );
        }
    };

    return (
        <div className="d-flex flex-column h-100 bg-white border-start">
            <div className="p-3 border-bottom bg-light">
                <h6 className="mb-0 d-flex align-items-center">
                    <i className="bi bi-gear-fill me-2"></i>
                    プロパティ
                </h6>
            </div>
            <div className="flex-grow-1 overflow-auto">
                {!selectedNode ? (
                    <div className="text-muted text-center mt-5 p-4">
                        <i className="bi bi-cursor-fill fs-1 d-block mb-3 opacity-50"></i>
                        <p className="mb-0">ノードを選択してください</p>
                        <small>ノードをクリックして設定を編集</small>
                    </div>
                ) : (
                    <div>
                        <div className="p-3 bg-light border-bottom">
                            <div className="d-flex align-items-center">
                                <div
                                    className="me-3 p-2 rounded"
                                    style={{
                                        backgroundColor:
                                            nodeDefinition?.color || "#666",
                                        color: "white",
                                    }}
                                >
                                    <i
                                        className={`${
                                            nodeDefinition?.icon || "bi-circle"
                                        } fs-5`}
                                    ></i>
                                </div>
                                <div className="flex-grow-1">
                                    <h6 className="mb-1">
                                        {selectedNode.name}
                                    </h6>
                                    <small className="text-muted">
                                        {nodeDefinition?.description}
                                    </small>
                                </div>
                            </div>
                        </div>

                        {(() => {
                            const incomingEdges = edges.filter((edge) => edge.target === selectedNode.id);
                            return incomingEdges.length > 0 && (
                                <div className="p-3 border-bottom bg-info bg-opacity-10">
                                    <h6 className="mb-2 d-flex align-items-center text-info">
                                        <i className="bi bi-arrow-down-circle me-2"></i>
                                        エッジで接続された入力 ({incomingEdges.length})
                                    </h6>
                                    <div className="mb-2">
                                        {incomingEdges.map((edge) => {
                                            const sourceNode = allNodes.find((n) => n.id === edge.source);
                                            if (!sourceNode) return null;
                                            
                                            const sourceOutputs = getNodeOutputs(sourceNode.type, sourceNode.properties);
                                            const outputId = edge.sourceHandle || sourceOutputs?.[0]?.id || 'output';
                                            const targetInputId = edge.targetHandle || nodeDefinition?.inputs?.[0]?.id || 'input';
                                            const variable = `${sourceNode.id}.${outputId}`;
                                            
                                            const outputDef = sourceOutputs?.find(o => o.id === outputId);
                                            const inputDef = nodeDefinition?.inputs?.find(i => i.id === targetInputId);
                                            
                                            return (
                                                <div key={edge.id || `${edge.source}-${edge.target}`} className="mb-2 p-2 rounded border bg-white">
                                                    <div className="d-flex align-items-center justify-content-between mb-1">
                                                        <div className="d-flex align-items-center">
                                                            <span className="badge bg-success me-2" style={{ fontSize: "0.65rem" }}>
                                                                {outputDef?.type || 'any'}
                                                            </span>
                                                            <strong className="text-info me-2">{sourceNode.name}</strong>
                                                            <i className="bi bi-arrow-right me-2 text-muted"></i>
                                                            <span className="badge bg-warning me-2" style={{ fontSize: "0.65rem" }}>
                                                                {inputDef?.type || 'any'}
                                                            </span>
                                                            <small className="text-muted">{inputDef?.name || targetInputId}</small>
                                                        </div>
                                                    </div>
                                                    <div className="text-center">
                                                        <code className="text-primary bg-light px-2 py-1 rounded" style={{ fontSize: "0.75rem" }}>
                                                            {`{{${variable}}}`}
                                                        </code>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    <small className="text-muted">
                                        <i className="bi bi-info-circle me-1"></i>
                                        上記の変数をプロパティで使用できます
                                    </small>
                                </div>
                            );
                        })()}

                        {nodeDefinition?.inputs &&
                            nodeDefinition.inputs.length > 0 && (
                                <div className="p-3 border-bottom">
                                    <h6 className="mb-2 d-flex align-items-center text-success">
                                        <i className="bi bi-arrow-right-circle me-2"></i>
                                        入力ポート
                                    </h6>
                                    {nodeDefinition.inputs.map((input: any) => {
                                        const incomingEdges = edges.filter(
                                            (edge) =>
                                                edge.target === selectedNode.id
                                        );
                                        let connectedEdges =
                                            incomingEdges.filter((edge) => {
                                                if (edge.targetHandle) {
                                                    return (
                                                        edge.targetHandle ===
                                                        input.id
                                                    );
                                                }
                                                return (
                                                    nodeDefinition?.inputs?.[0]
                                                        ?.id === input.id
                                                );
                                            });
                                        if (
                                            nodeDefinition?.inputs?.length ===
                                                1 &&
                                            connectedEdges.length === 0 &&
                                            incomingEdges.length > 0
                                        ) {
                                            connectedEdges = incomingEdges;
                                        }
                                        const sourceVariables: string[] = [];
                                        connectedEdges.forEach((edge) => {
                                            const sourceNode = allNodes.find(
                                                (n) => n.id === edge.source
                                            );
                                            if (sourceNode) {
                                                const srcOutputs = getNodeOutputs(sourceNode.type, sourceNode.properties);
                                                const outputId =
                                                    edge.sourceHandle ||
                                                    srcOutputs?.[0]
                                                        ?.id ||
                                                    "output";
                                                sourceVariables.push(
                                                    `${sourceNode.id}.${outputId}`
                                                );
                                            }
                                        });
                                        const isConnected =
                                            sourceVariables.length > 0;
                                        const typeErrors: string[] = [];
                                        sourceVariables.forEach((sv) => {
                                            const [srcNodeId, srcOutputId] =
                                                sv.split(".");
                                            const srcNode = allNodes.find(
                                                (n) => n.id === srcNodeId
                                            );
                                            if (srcNode) {
                                                if (srcNode.type === "start") {
                                                    // 個別出力対応: 実際の出力タイプを使用
                                                    const srcOutputs = getNodeOutputs(srcNode.type, srcNode.properties);
                                                    const outDef = srcOutputs?.find(o => o.id === srcOutputId) || srcOutputs?.[0];
                                                    const sourceType = outDef?.type || 'string';
                                                    if (
                                                        !isTypeCompatible(
                                                            sourceType,
                                                            input.type
                                                        )
                                                    ) {
                                                        typeErrors.push(
                                                            `${srcNode.name}: ${sourceType} → ${input.type}`
                                                        );
                                                    }
                                                } else {
                                                    const validation =
                                                        validateEdgeConnection(
                                                            srcNode.type,
                                                            srcOutputId,
                                                            selectedNode.type,
                                                            input.id,
                                                            srcNode.properties
                                                        );
                                                    if (!validation.valid) {
                                                        typeErrors.push(
                                                            `${srcNode.name}: ${validation.error}`
                                                        );
                                                    }
                                                }
                                            }
                                        });
                                        // 各接続の型を算出
                                        const variableTypeMap: Record<
                                            string,
                                            string
                                        > = {};
                                        sourceVariables.forEach((sv) => {
                                            const [srcNodeId, srcOutputId] =
                                                sv.split(".");
                                            const srcNode = allNodes.find(
                                                (n) => n.id === srcNodeId
                                            );
                                            if (srcNode) {
                                                if (srcNode.type === "start") {
                                                    // 個別出力対応: 実際の出力タイプを使用
                                                    const srcOutputs = getNodeOutputs(srcNode.type, srcNode.properties);
                                                    const outDef = srcOutputs?.find(o => o.id === srcOutputId) || srcOutputs?.[0];
                                                    variableTypeMap[sv] = outDef?.type || 'string';
                                                } else {
                                                    const srcOutputs = getNodeOutputs(srcNode.type, srcNode.properties);
                                                    const outDef =
                                                        srcOutputs?.find(
                                                            (o) =>
                                                                o.id ===
                                                                srcOutputId
                                                        ) ||
                                                        srcOutputs?.[0];
                                                    variableTypeMap[sv] =
                                                        outDef?.type ||
                                                        input.type;
                                                }
                                            } else {
                                                variableTypeMap[sv] =
                                                    input.type;
                                            }
                                        });
                                        const expectedType = input.type;
                                        return (
                                            <div
                                                key={input.id}
                                                className="mb-3 p-2 rounded border"
                                                style={{
                                                    backgroundColor: isConnected
                                                        ? "#f8f9fa"
                                                        : "#fff",
                                                }}
                                            >
                                                <div className="d-flex align-items-center justify-content-between mb-2">
                                                    <div className="d-flex align-items-center flex-grow-1 min-width-0">
                                                        <span
                                                            className="badge bg-success me-2 flex-shrink-0"
                                                            style={{
                                                                fontSize:
                                                                    "0.7rem",
                                                            }}
                                                        >
                                                            {expectedType}
                                                        </span>
                                                        <div className="flex-grow-1 min-width-0">
                                                            <strong className="text-success">
                                                                {input.name}
                                                            </strong>
                                                            {input.required && (
                                                                <span className="text-danger ms-1">
                                                                    *
                                                                </span>
                                                            )}
                                                            {input.description && (
                                                                <div>
                                                                    <small className="text-muted">
                                                                        {
                                                                            input.description
                                                                        }
                                                                    </small>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <span
                                                        className={`badge flex-shrink-0 ms-2 ${
                                                            isConnected
                                                                ? "bg-success"
                                                                : "bg-secondary"
                                                        }`}
                                                    >
                                                        {isConnected
                                                            ? "接続済み"
                                                            : "未接続"}
                                                    </span>
                                                </div>
                                                {isConnected && (
                                                    <div className="mt-2 p-2 rounded bg-success bg-opacity-10 border border-success border-opacity-25">
                                                        <div className="d-flex align-items-center mb-2">
                                                            <i className="bi bi-arrow-right text-success me-2"></i>
                                                            <small className="text-success fw-semibold">
                                                                受信データ (
                                                                {
                                                                    sourceVariables.length
                                                                }
                                                                )
                                                            </small>
                                                        </div>
                                                        <div className="d-flex flex-column gap-2">
                                                            {sourceVariables.map(
                                                                (sv) => {
                                                                    const [
                                                                        nid,
                                                                    ] =
                                                                        sv.split(
                                                                            "."
                                                                        );
                                                                    const srcNode =
                                                                        allNodes.find(
                                                                            (
                                                                                n
                                                                            ) =>
                                                                                n.id ===
                                                                                nid
                                                                        );
                                                                    return (
                                                                        <div
                                                                            key={
                                                                                sv
                                                                            }
                                                                            className="d-flex flex-column"
                                                                        >
                                                                            <div className="d-flex align-items-center gap-2 mb-1">
                                                                                <span
                                                                                    className="badge bg-success-subtle text-success border border-success border-opacity-25"
                                                                                    style={{
                                                                                        fontSize:
                                                                                            "0.6rem",
                                                                                    }}
                                                                                >
                                                                                    {variableTypeMap[
                                                                                        sv
                                                                                    ] ||
                                                                                        expectedType}
                                                                                </span>
                                                                                <code
                                                                                    className="text-success bg-white px-2 py-1 rounded border d-inline-block"
                                                                                    style={{
                                                                                        fontSize:
                                                                                            "0.75rem",
                                                                                        wordBreak:
                                                                                            "break-all",
                                                                                    }}
                                                                                >
                                                                                    {`{{${sv}}}`}
                                                                                </code>
                                                                            </div>
                                                                            <small className="text-muted">
                                                                                {srcNode
                                                                                    ? `「${srcNode.name}」から`
                                                                                    : nid}
                                                                            </small>
                                                                        </div>
                                                                    );
                                                                }
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                                {!isConnected &&
                                                    input.required && (
                                                        <div className="mt-2 p-2 rounded bg-warning bg-opacity-10 border border-warning border-opacity-25">
                                                            <small className="text-warning">
                                                                <i className="bi bi-exclamation-triangle me-1"></i>
                                                                この必須入力は接続されていません
                                                            </small>
                                                        </div>
                                                    )}
                                                {typeErrors.length > 0 && (
                                                    <div className="mt-2 p-2 rounded bg-danger bg-opacity-10 border border-danger border-opacity-25">
                                                        <small className="text-danger d-block mb-1">
                                                            <i className="bi bi-x-circle me-1"></i>
                                                            型エラー (
                                                            {typeErrors.length})
                                                        </small>
                                                        <ul className="mb-0 ps-3">
                                                            {typeErrors.map(
                                                                (e, i) => (
                                                                    <li
                                                                        key={i}
                                                                        className="text-danger"
                                                                        style={{
                                                                            fontSize:
                                                                                "0.7rem",
                                                                        }}
                                                                    >
                                                                        {e}
                                                                    </li>
                                                                )
                                                            )}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                        <div className="p-3">
                            <h6 className="mb-3 d-flex align-items-center">
                                <i className="bi bi-sliders me-2"></i>
                                設定
                            </h6>
                            
                            {/* スタートノード専用の入力設定エディター */}
                            {selectedNode?.type === 'start' && (
                                <StartNodeInputsEditor
                                    inputs={selectedNode.properties.inputs || []}
                                    onChange={(inputs: StartNodeInput[]) => 
                                        handlePropertyChange('inputs', inputs)
                                    }
                                />
                            )}

                            {nodeDefinition?.properties &&
                            nodeDefinition.properties.length > 0 ? (
                                <form>
                                    {nodeDefinition.properties.map(
                                        (property: any) => (
                                            <PropertyEditor
                                                key={property.id}
                                                property={property}
                                                value={
                                                    selectedNode.properties?.[
                                                        property.id
                                                    ]
                                                }
                                                onChange={(value) =>
                                                    handlePropertyChange(
                                                        property.id,
                                                        value
                                                    )
                                                }
                                                availableVariables={
                                                    availableVariables
                                                }
                                                allProperties={
                                                    selectedNode.properties ||
                                                    {}
                                                }
                                            />
                                        )
                                    )}
                                </form>
                            ) : (
                                <form>
                                    {templateId === "image-analysis" && (
                                        <ImageAnalysisOptions
                                            node={selectedNode}
                                            onChange={handleLegacyInputChange}
                                        />
                                    )}
                                    {templateId === "document-generation" && (
                                        <DocumentGenerationOptions
                                            node={selectedNode}
                                            onChange={handleLegacyInputChange}
                                        />
                                    )}
                                </form>
                            )}
                        </div>

                        {(() => {
                            const nodeOutputs = selectedNode ? getNodeOutputs(selectedNode.type, selectedNode.properties) : [];
                            return nodeOutputs.length > 0 && (
                                <div className="p-3 border-top bg-warning bg-opacity-10">
                                    <h6 className="mb-2 d-flex align-items-center text-warning-emphasis">
                                        <i className="bi bi-arrow-up-circle me-2"></i>
                                        出力ポート
                                    </h6>
                                    {nodeOutputs.map((output: any) => (
                                        <div
                                            key={output.id}
                                            className="d-flex align-items-center mb-2 p-2 rounded bg-light"
                                        >
                                            <span
                                                className="badge bg-warning me-2"
                                                style={{
                                                    fontSize: "0.7rem",
                                                }}
                                            >
                                                {output.type}
                                            </span>
                                            <div>
                                                <small>
                                                    <strong>
                                                        {output.name}
                                                    </strong>
                                                </small>
                                                <br />
                                                <small className="text-muted">
                                                    変数名:{" "}
                                                    <code>{`{{${selectedNode?.id}.${output.id}}}`}</code>
                                                </small>
                                                {output.description && (
                                                    <>
                                                        <br />
                                                        <small className="text-muted">
                                                            {output.description}
                                                        </small>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    <small className="text-muted">
                                        <i className="bi bi-info-circle me-1"></i>
                                        他のノードでこれらの値を参照できます
                                    </small>
                                </div>
                            );
                        })()}
                    </div>
                )}
            </div>
        </div>
    );
};

export default PropertyPanel;

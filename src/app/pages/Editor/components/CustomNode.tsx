import React from "react";
import { Handle, Position, NodeProps } from "reactflow";
import { NODE_TYPES, getNodeTypeById } from "../types/nodeTypes";

interface CustomNodeData {
    name: string;
    nodeType: string;
    properties: any;
    isSelected: boolean;
    onSelect: (nodeId: string) => void;
}

const CustomNode: React.FC<NodeProps<CustomNodeData>> = ({ id, data }) => {
    const nodeDefinition = getNodeTypeById(data.nodeType);

    const getNodeIcon = (nodeType: string) => {
        if (nodeDefinition) {
            return nodeDefinition.icon;
        }

        // レガシーノードタイプのフォールバック
        switch (nodeType) {
            case "input":
                return "bi-arrow-down-circle";
            case "model":
                return "bi-cpu";
            case "output":
                return "bi-arrow-up-circle";
            default:
                return "bi-circle";
        }
    };

    const getNodeColor = (nodeType: string) => {
        if (nodeDefinition) {
            return nodeDefinition.color;
        }

        // レガシーノードタイプのフォールバック
        switch (nodeType) {
            case "input":
                return "#28a745";
            case "model":
                return "#007bff";
            case "output":
                return "#dc3545";
            default:
                return "#6c757d";
        }
    };

    // 入力ハンドルを描画
    const renderInputHandles = () => {
        if (!nodeDefinition?.inputs || nodeDefinition.inputs.length === 0) {
            return null;
        }

        return nodeDefinition.inputs.map((input, index) => (
            <Handle
                key={`input-${input.id}`}
                type="target"
                position={Position.Left}
                id={input.id}
                style={{
                    top: `${30 + index * 20}px`,
                    background: "#555",
                    width: "8px",
                    height: "8px",
                }}
                title={input.name}
            />
        ));
    };

    // 出力ハンドルを描画
    const renderOutputHandles = () => {
        if (!nodeDefinition?.outputs || nodeDefinition.outputs.length === 0) {
            // 開始ノードは入力タイプに応じて出力ポートを動的に表示
            if (data.nodeType === "start") {
                const outputType = data.properties.inputType || "any";
                return (
                    <Handle
                        type="source"
                        position={Position.Right}
                        id="output"
                        style={{
                            background: "#555",
                            width: "8px",
                            height: "8px",
                            top: "40px",
                        }}
                        title={`出力 (${outputType})`}
                    />
                );
            }

            return null;
        }

        // IF/ELSEノードの場合は特別な配置
        if (data.nodeType === "if_else") {
            return (
                <>
                    <Handle
                        key="output-true"
                        type="source"
                        position={Position.Right}
                        id="true"
                        style={{
                            top: "25px",
                            background: "#28a745",
                            width: "10px",
                            height: "10px",
                        }}
                        title="True"
                    />
                    <Handle
                        key="output-false"
                        type="source"
                        position={Position.Right}
                        id="false"
                        style={{
                            top: "55px",
                            background: "#dc3545",
                            width: "10px",
                            height: "10px",
                        }}
                        title="False"
                    />
                </>
            );
        }

        return nodeDefinition.outputs.map((output, index) => (
            <Handle
                key={`output-${output.id}`}
                type="source"
                position={Position.Right}
                id={output.id}
                style={{
                    top: `${30 + index * 20}px`,
                    background: "#555",
                    width: "8px",
                    height: "8px",
                }}
                title={output.name}
            />
        ));
    };

    const getNodeHeight = () => {
        const inputCount = nodeDefinition?.inputs?.length || 0;
        const outputCount = nodeDefinition?.outputs?.length || 0;
        const maxPorts = Math.max(inputCount, outputCount);
        return Math.max(80, 60 + maxPorts * 20);
    };

    return (
        <>
            {renderInputHandles()}

            <div
                className={`card shadow-sm ${
                    data.isSelected ? "border-primary border-2" : ""
                }`}
                onClick={() => data.onSelect(id)}
                style={{
                    cursor: "pointer",
                    width: "180px",
                    minHeight: `${getNodeHeight()}px`,
                    backgroundColor: "#fff",
                    border: data.isSelected
                        ? "2px solid #007bff"
                        : "1px solid #dee2e6",
                    position: "relative",
                }}
            >
                {/* データフローの方向を示すアイコン */}
                {nodeDefinition?.inputs &&
                    nodeDefinition?.inputs.length > 0 && (
                        <div
                            style={{
                                position: "absolute",
                                left: "5px",
                                top: "5px",
                                fontSize: "10px",
                                color: "#28a745",
                                backgroundColor: "#f8f9fa",
                                padding: "2px 4px",
                                borderRadius: "3px",
                                border: "1px solid #28a745",
                            }}
                        >
                            <i className="bi bi-arrow-down-left"></i>
                        </div>
                    )}

                {/* 出力があることを示すアイコン */}
                {nodeDefinition?.outputs &&
                    nodeDefinition?.outputs.length > 0 && (
                        <div
                            style={{
                                position: "absolute",
                                right: "5px",
                                top: "5px",
                                fontSize: "10px",
                                color: "#ffc107",
                                backgroundColor: "#f8f9fa",
                                padding: "2px 4px",
                                borderRadius: "3px",
                                border: "1px solid #ffc107",
                            }}
                        >
                            <i className="bi bi-arrow-up-right"></i>
                        </div>
                    )}

                <div className="card-body p-3 text-center">
                    <div
                        className={`d-flex align-items-center justify-content-center mb-2`}
                        style={{ color: getNodeColor(data.nodeType) }}
                    >
                        <i
                            className={`${getNodeIcon(
                                data.nodeType
                            )} fs-4 me-2`}
                        ></i>
                        <h6
                            className="card-title mb-0"
                            style={{ color: "#333" }}
                        >
                            {data.name}
                        </h6>
                    </div>
                    <small className="text-muted">
                        {nodeDefinition
                            ? nodeDefinition.description
                            : data.nodeType}
                    </small>

                    {/* IF/ELSEノードの場合はTrue/Falseラベルを表示 */}
                    {data.nodeType === "if_else" && (
                        <div className="mt-2" style={{ fontSize: "10px" }}>
                            <div style={{ color: "#28a745" }}>True ↗</div>
                            <div style={{ color: "#dc3545" }}>False ↘</div>
                        </div>
                    )}
                </div>
            </div>

            {renderOutputHandles()}
        </>
    );
};

export default CustomNode;

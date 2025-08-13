import React, { useState } from "react";
import {
    NODE_TYPES,
    NODE_CATEGORIES,
    NodeTypeDefinition,
    getNodeTypesByCategory,
} from "../types/nodeTypes";

interface NodePaletteProps {
    onDragStart: (event: React.DragEvent, nodeType: NodeTypeDefinition) => void;
}

const CATEGORY_LABELS = {
    [NODE_CATEGORIES.START]: "開始",
    [NODE_CATEGORIES.LLM]: "LLM",
    [NODE_CATEGORIES.IMAGE_ANALYSIS]: "画像解析",
    [NODE_CATEGORIES.LOGIC]: "ロジック",
    [NODE_CATEGORIES.END]: "終了",
};

const NodePalette: React.FC<NodePaletteProps> = ({ onDragStart }) => {
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    // Use Object.keys for wider TypeScript lib compatibility instead of Object.values
    const categories = Object.keys(CATEGORY_LABELS) as Array<
        keyof typeof CATEGORY_LABELS
    >;

    const filteredNodes = NODE_TYPES.filter(
        (node) =>
            node.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            node.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleCategory = (category: string) => {
        setActiveCategory(activeCategory === category ? null : category);
    };

    const renderNodeItem = (nodeType: NodeTypeDefinition) => (
        <div
            key={nodeType.id}
            className="node-item p-2 mb-2 border rounded cursor-pointer d-flex align-items-center"
            draggable
            onDragStart={(e) => onDragStart(e, nodeType)}
            style={{
                cursor: "grab",
                backgroundColor: "#f8f9fa",
                borderColor: nodeType.color,
                borderWidth: "2px",
                borderStyle: "solid",
            }}
            onMouseDown={(e) => (e.currentTarget.style.cursor = "grabbing")}
            onMouseUp={(e) => (e.currentTarget.style.cursor = "grab")}
        >
            <div className="me-2" style={{ color: nodeType.color }}>
                <i className={`${nodeType.icon} fs-5`}></i>
            </div>
            <div className="flex-grow-1">
                <div className="fw-semibold small">{nodeType.name}</div>
                <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                    {nodeType.description}
                </div>
            </div>
        </div>
    );

    return (
        <div
            className="node-palette h-100 d-flex flex-column"
            style={{
                backgroundColor: "#fff",
                borderRight: "1px solid #dee2e6",
            }}
        >
            {/* ヘッダー */}
            <div className="p-3 border-bottom">
                <h6 className="mb-3">ノードパレット</h6>
                <div className="input-group input-group-sm">
                    <span className="input-group-text">
                        <i className="bi bi-search"></i>
                    </span>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="ノードを検索..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* ノードリスト */}
            <div className="flex-grow-1 overflow-auto p-3">
                {searchTerm ? (
                    /* 検索結果 */
                    <div>
                        <h6
                            className="text-muted mb-2 d-block"
                            style={{ fontSize: "1rem", fontWeight: "normal" }}
                        >
                            検索結果 ({filteredNodes.length})
                        </h6>
                        {filteredNodes.map(renderNodeItem)}
                    </div>
                ) : (
                    /* カテゴリ別表示 */
                    categories.map((category) => {
                        const categoryNodes = getNodeTypesByCategory(category);
                        const isActive = activeCategory === category;

                        return (
                            <div key={category} className="mb-3">
                                <div
                                    className="d-flex align-items-center justify-content-between p-2 bg-light rounded cursor-pointer"
                                    onClick={() => toggleCategory(category)}
                                >
                                    <span className="fw-semibold small">
                                        {
                                            CATEGORY_LABELS[
                                                category as keyof typeof CATEGORY_LABELS
                                            ]
                                        }
                                    </span>
                                    <i
                                        className={`bi ${
                                            isActive
                                                ? "bi-chevron-down"
                                                : "bi-chevron-right"
                                        }`}
                                    ></i>
                                </div>

                                {isActive && (
                                    <div className="mt-2">
                                        {categoryNodes.map(renderNodeItem)}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>

            {/* フッター */}
            <div className="p-3 border-top bg-light">
                <small className="text-muted">
                    <i className="bi bi-info-circle me-1"></i>
                    ノードをドラッグしてキャンバスに追加
                </small>
            </div>
        </div>
    );
};

export default NodePalette;

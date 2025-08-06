import React from "react";

interface Node {
    id: string;
    type: string;
    name: string;
    properties: any;
}

interface PropertyPanelProps {
    selectedNode: Node | null;
    onNodePropertyChange: (
        nodeId: string,
        propertyName: string,
        value: any
    ) => void;
    templateId: string | undefined;
}

// Separate functional components for rendering options
const ImageAnalysisOptions: React.FC<{
    node: Node;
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
    node: Node;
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
}) => {
    const handleInputChange = (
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
        <div className="d-flex flex-column h-100 bg-white border-start p-4">
            <h4 className="mb-3">プロパティ</h4>
            <hr />
            {!selectedNode ? (
                <div className="text-muted mt-2">ノードを選択してください</div>
            ) : (
                <form>
                    <h5 className="mb-3">{selectedNode.name}</h5>
                    {templateId === "image-analysis" && (
                        <ImageAnalysisOptions
                            node={selectedNode}
                            onChange={handleInputChange}
                        />
                    )}
                    {templateId === "document-generation" && (
                        <DocumentGenerationOptions
                            node={selectedNode}
                            onChange={handleInputChange}
                        />
                    )}
                </form>
            )}
        </div>
    );
};

export default PropertyPanel;

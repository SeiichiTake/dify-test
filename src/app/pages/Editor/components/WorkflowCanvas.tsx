import React from "react";

interface Node {
    id: string;
    name: string;
}

interface WorkflowCanvasProps {
    nodes: Node[];
    selectedNodeId: string | null;
    onNodeSelect: (nodeId: string) => void;
}

const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
    nodes,
    selectedNodeId,
    onNodeSelect,
}) => {
    return (
        <div className="d-flex align-items-center justify-content-center bg-light h-100 p-3">
            {nodes.map((node, index) => (
                <React.Fragment key={node.id}>
                    <div className="col-auto">
                        <div
                            className={`card text-center shadow-sm ${
                                selectedNodeId === node.id
                                    ? "border-primary border-2"
                                    : ""
                            }`}
                            onClick={() => onNodeSelect(node.id)}
                            style={{ cursor: "pointer", width: "12rem" }}
                        >
                            <div className="card-body">
                                <h6 className="card-title mb-0">{node.name}</h6>
                            </div>
                        </div>
                    </div>
                    {index < nodes.length - 1 && (
                        <div className="col-auto">
                            <i className="bi bi-arrow-right fs-3 text-muted mx-3"></i>
                        </div>
                    )}
                </React.Fragment>
            ))}
        </div>
    );
};

export default WorkflowCanvas;

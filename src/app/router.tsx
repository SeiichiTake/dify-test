import React from "react";
import { Routes, Route } from "react-router-dom";
import AppLayout from "./layout/AppLayout";
import Dashboard from "./pages/Dashboard/Dashboard";
import Editor from "./pages/Editor/Editor";
import Management from "./pages/Management/Management";
import WorkflowEditor from "./pages/Editor/WorkflowEditor";

export const AppRoutes: React.FC = () => {
    return (
        <Routes>
            <Route path="/" element={<AppLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="editor" element={<Editor />} />
                <Route
                    path="editor/workflow/:templateId"
                    element={<WorkflowEditor />}
                />
                <Route path="management" element={<Management />} />
            </Route>
        </Routes>
    );
};

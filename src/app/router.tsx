import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { WorkflowEditor } from './pages/WorkflowEditor';
import { WorkflowList } from './pages/WorkflowList';
import { Execution } from './pages/Execution';
import { Settings } from './pages/Settings';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/workflows" replace />} />
      <Route path="/workflows" element={<WorkflowList />} />
      <Route path="/workflows/:id/edit" element={<WorkflowEditor />} />
      <Route path="/workflows/new" element={<WorkflowEditor />} />
      <Route path="/execution/:id" element={<Execution />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
};
import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import { AppRoutes } from './router';
import { AppLayout } from './layout/AppLayout';
import './App.css';

function App() {
  return (
    <Router>
      <AppLayout>
        <AppRoutes />
      </AppLayout>
    </Router>
  );
}

export default App;
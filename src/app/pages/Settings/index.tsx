import React, { useState } from 'react';
import { ApiKeys } from './ApiKeys';
import { UserPrefs } from './UserPrefs';
import './Settings.css';

export const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'api-keys' | 'preferences'>('api-keys');

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Configure your application settings and preferences</p>
      </div>
      
      <div className="settings-nav">
        <button 
          className={activeTab === 'api-keys' ? 'nav-item active' : 'nav-item'}
          onClick={() => setActiveTab('api-keys')}
        >
          🔑 API Keys
        </button>
        <button 
          className={activeTab === 'preferences' ? 'nav-item active' : 'nav-item'}
          onClick={() => setActiveTab('preferences')}
        >
          ⚙️ Preferences
        </button>
      </div>
      
      <div className="settings-content">
        {activeTab === 'api-keys' ? <ApiKeys /> : <UserPrefs />}
      </div>
    </div>
  );
};
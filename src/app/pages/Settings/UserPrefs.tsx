import React, { useState } from 'react';
import './UserPrefs.css';

interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: string;
  autoSave: boolean;
  notifications: boolean;
  debugMode: boolean;
  defaultModel: string;
  maxTokens: number;
  temperature: number;
  timeout: number;
}

export const UserPrefs: React.FC = () => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    theme: 'light',
    language: 'en',
    autoSave: true,
    notifications: true,
    debugMode: false,
    defaultModel: 'gpt-3.5-turbo',
    maxTokens: 1000,
    temperature: 0.7,
    timeout: 30
  });

  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (field: keyof UserPreferences, value: any) => {
    setPreferences(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // Save preferences logic here
    console.log('Saving preferences:', preferences);
    setHasChanges(false);
  };

  const handleReset = () => {
    setPreferences({
      theme: 'light',
      language: 'en',
      autoSave: true,
      notifications: true,
      debugMode: false,
      defaultModel: 'gpt-3.5-turbo',
      maxTokens: 1000,
      temperature: 0.7,
      timeout: 30
    });
    setHasChanges(true);
  };

  return (
    <div className="user-prefs">
      <div className="section-header">
        <h2>User Preferences</h2>
        {hasChanges && (
          <div className="save-indicator">
            <span className="unsaved-dot"></span>
            Unsaved changes
          </div>
        )}
      </div>

      <div className="prefs-sections">
        <div className="prefs-section">
          <h3>Appearance</h3>
          <div className="setting-group">
            <label className="setting-label">Theme</label>
            <select
              value={preferences.theme}
              onChange={(e) => handleChange('theme', e.target.value)}
              className="setting-select"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
          
          <div className="setting-group">
            <label className="setting-label">Language</label>
            <select
              value={preferences.language}
              onChange={(e) => handleChange('language', e.target.value)}
              className="setting-select"
            >
              <option value="en">English</option>
              <option value="ja">Japanese</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>
        </div>

        <div className="prefs-section">
          <h3>Editor</h3>
          <div className="setting-group">
            <label className="setting-label toggle-label">
              <input
                type="checkbox"
                checked={preferences.autoSave}
                onChange={(e) => handleChange('autoSave', e.target.checked)}
                className="setting-checkbox"
              />
              <span className="toggle-text">Auto-save workflows</span>
            </label>
          </div>
          
          <div className="setting-group">
            <label className="setting-label toggle-label">
              <input
                type="checkbox"
                checked={preferences.notifications}
                onChange={(e) => handleChange('notifications', e.target.checked)}
                className="setting-checkbox"
              />
              <span className="toggle-text">Show notifications</span>
            </label>
          </div>
          
          <div className="setting-group">
            <label className="setting-label toggle-label">
              <input
                type="checkbox"
                checked={preferences.debugMode}
                onChange={(e) => handleChange('debugMode', e.target.checked)}
                className="setting-checkbox"
              />
              <span className="toggle-text">Debug mode</span>
            </label>
          </div>
        </div>

        <div className="prefs-section">
          <h3>AI Model Defaults</h3>
          <div className="setting-group">
            <label className="setting-label">Default Model</label>
            <select
              value={preferences.defaultModel}
              onChange={(e) => handleChange('defaultModel', e.target.value)}
              className="setting-select"
            >
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
              <option value="gpt-4">GPT-4</option>
              <option value="claude-2">Claude 2</option>
              <option value="palm-2">PaLM 2</option>
            </select>
          </div>
          
          <div className="setting-group">
            <label className="setting-label">Max Tokens</label>
            <input
              type="number"
              value={preferences.maxTokens}
              onChange={(e) => handleChange('maxTokens', parseInt(e.target.value))}
              className="setting-input"
              min="1"
              max="4000"
            />
          </div>
          
          <div className="setting-group">
            <label className="setting-label">Temperature</label>
            <div className="range-input">
              <input
                type="range"
                value={preferences.temperature}
                onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                className="setting-range"
                min="0"
                max="1"
                step="0.1"
              />
              <span className="range-value">{preferences.temperature}</span>
            </div>
          </div>
          
          <div className="setting-group">
            <label className="setting-label">Timeout (seconds)</label>
            <input
              type="number"
              value={preferences.timeout}
              onChange={(e) => handleChange('timeout', parseInt(e.target.value))}
              className="setting-input"
              min="5"
              max="300"
            />
          </div>
        </div>
      </div>

      <div className="prefs-actions">
        <button 
          className="reset-button"
          onClick={handleReset}
        >
          Reset to Defaults
        </button>
        <button 
          className="save-button"
          onClick={handleSave}
          disabled={!hasChanges}
        >
          Save Changes
        </button>
      </div>
    </div>
  );
};
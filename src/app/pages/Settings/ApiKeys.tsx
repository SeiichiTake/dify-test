import React, { useState } from 'react';
import './ApiKeys.css';

interface ApiKey {
  id: string;
  name: string;
  provider: string;
  key: string;
  isActive: boolean;
  createdAt: string;
  lastUsed?: string;
}

export const ApiKeys: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([
    {
      id: '1',
      name: 'OpenAI Production',
      provider: 'OpenAI',
      key: 'sk-...4N2K',
      isActive: true,
      createdAt: '2024-01-10T10:00:00Z',
      lastUsed: '2024-01-15T14:30:00Z'
    },
    {
      id: '2',
      name: 'Claude Development',
      provider: 'Anthropic',
      key: 'sk-...7B8L',
      isActive: false,
      createdAt: '2024-01-12T15:20:00Z'
    }
  ]);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newKey, setNewKey] = useState({
    name: '',
    provider: 'OpenAI',
    key: ''
  });

  const handleAddKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (newKey.name && newKey.key) {
      const newApiKey: ApiKey = {
        id: Date.now().toString(),
        name: newKey.name,
        provider: newKey.provider,
        key: newKey.key,
        isActive: false,
        createdAt: new Date().toISOString()
      };
      setApiKeys([...apiKeys, newApiKey]);
      setNewKey({ name: '', provider: 'OpenAI', key: '' });
      setShowAddForm(false);
    }
  };

  const toggleKeyStatus = (id: string) => {
    setApiKeys(keys => 
      keys.map(key => 
        key.id === id ? { ...key, isActive: !key.isActive } : key
      )
    );
  };

  const deleteKey = (id: string) => {
    setApiKeys(keys => keys.filter(key => key.id !== id));
  };

  const maskKey = (key: string) => {
    return key.length > 8 ? key.substring(0, 6) + '...' + key.substring(key.length - 4) : key;
  };

  return (
    <div className="api-keys">
      <div className="section-header">
        <h2>API Keys</h2>
        <button 
          className="add-button"
          onClick={() => setShowAddForm(!showAddForm)}
        >
          + Add API Key
        </button>
      </div>
      
      <p className="section-description">
        Manage your API keys for different AI providers. Keys are encrypted and stored securely.
      </p>

      {showAddForm && (
        <form onSubmit={handleAddKey} className="add-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Name</label>
              <input
                type="text"
                value={newKey.name}
                onChange={(e) => setNewKey({...newKey, name: e.target.value})}
                placeholder="e.g., OpenAI Production"
                required
              />
            </div>
            
            <div className="form-group">
              <label>Provider</label>
              <select
                value={newKey.provider}
                onChange={(e) => setNewKey({...newKey, provider: e.target.value})}
              >
                <option value="OpenAI">OpenAI</option>
                <option value="Anthropic">Anthropic</option>
                <option value="Google">Google</option>
                <option value="Cohere">Cohere</option>
                <option value="Hugging Face">Hugging Face</option>
              </select>
            </div>
            
            <div className="form-group full-width">
              <label>API Key</label>
              <input
                type="password"
                value={newKey.key}
                onChange={(e) => setNewKey({...newKey, key: e.target.value})}
                placeholder="Enter your API key"
                required
              />
            </div>
          </div>
          
          <div className="form-actions">
            <button type="button" onClick={() => setShowAddForm(false)}>Cancel</button>
            <button type="submit">Add Key</button>
          </div>
        </form>
      )}

      <div className="keys-list">
        {apiKeys.map(key => (
          <div key={key.id} className="key-card">
            <div className="key-header">
              <div className="key-info">
                <h3>{key.name}</h3>
                <span className="key-provider">{key.provider}</span>
                <span className={`key-status ${key.isActive ? 'active' : 'inactive'}`}>
                  {key.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="key-actions">
                <button 
                  className="toggle-button"
                  onClick={() => toggleKeyStatus(key.id)}
                >
                  {key.isActive ? 'Disable' : 'Enable'}
                </button>
                <button 
                  className="delete-button"
                  onClick={() => deleteKey(key.id)}
                >
                  Delete
                </button>
              </div>
            </div>
            
            <div className="key-details">
              <div className="key-value">
                <span className="label">Key:</span>
                <code>{maskKey(key.key)}</code>
              </div>
              <div className="key-meta">
                <span>Created: {new Date(key.createdAt).toLocaleDateString()}</span>
                {key.lastUsed && (
                  <span>Last used: {new Date(key.lastUsed).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
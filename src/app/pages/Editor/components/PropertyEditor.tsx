import React from 'react';
import { NodePropertyDefinition } from '../types/nodeTypes';

interface PropertyEditorProps {
  property: NodePropertyDefinition;
  value: any;
  onChange: (value: any) => void;
  availableVariables?: string[];
  allProperties?: { [key: string]: any }; // 他のプロパティ値を参照するため
}

const PropertyEditor: React.FC<PropertyEditorProps> = ({
  property,
  value,
  onChange,
  availableVariables = [],
  allProperties = {}
}) => {
  // IF/ELSEノードの条件に応じた表示制御
  const shouldShowProperty = () => {
    // compareValueは「空である」「空でない」以外の場合に表示
    if (property.id === 'compareValue') {
      const operator = allProperties.operator;
      return operator && ['is_empty', 'is_not_empty'].indexOf(operator) === -1;
    }
    
    // customConditionは「カスタム条件式」選択時のみ表示
    if (property.id === 'customCondition') {
      return allProperties.operator === 'custom';
    }
    
    return true;
  };

  if (!shouldShowProperty()) {
    return null;
  }
  const renderInput = () => {
    switch (property.type) {
      case 'string':
        return (
          <input
            type="text"
            className="form-control"
            value={value || property.defaultValue || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={property.placeholder}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            className="form-control"
            value={value || property.defaultValue || 0}
            onChange={(e) => onChange(Number(e.target.value))}
            min={property.min}
            max={property.max}
            step={property.step}
          />
        );

      case 'boolean':
        return (
          <div className="form-check">
            <input
              type="checkbox"
              className="form-check-input"
              checked={value !== undefined ? value : property.defaultValue}
              onChange={(e) => onChange(e.target.checked)}
              id={`prop-${property.id}`}
            />
            <label className="form-check-label" htmlFor={`prop-${property.id}`}>
              有効
            </label>
          </div>
        );

      case 'select':
        return (
          <select
            className="form-select"
            value={value || property.defaultValue}
            onChange={(e) => onChange(e.target.value)}
          >
            {property.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'textarea':
        return (
          <div>
            <textarea
              className="form-control"
              value={value || property.defaultValue || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={property.placeholder}
              rows={property.rows || 3}
            />
            {availableVariables.length > 0 && (
              <div className="mt-2 p-2 rounded bg-light border">
                <small className="text-muted fw-semibold d-flex align-items-center mb-2">
                  <i className="bi bi-lightning-charge me-1"></i>
                  利用可能な変数を挿入:
                </small>
                <div className="d-flex flex-wrap gap-1">
                  {availableVariables.map((variable) => {
                    const [nodeId, outputId] = variable.split('.');
                    return (
                      <button
                        key={variable}
                        type="button"
                        className="btn btn-outline-primary btn-sm d-flex align-items-center"
                        onClick={() => {
                          const currentValue = value || property.defaultValue || '';
                          onChange(currentValue + `{{${variable}}}`);
                        }}
                        style={{ fontSize: '0.7rem' }}
                        title={`${nodeId}の${outputId}を挿入`}
                      >
                        <i className="bi bi-plus-circle me-1"></i>
                        {`{{${variable}}}`}
                      </button>
                    );
                  })}
                </div>
                <small className="text-muted mt-1 d-block">
                  <i className="bi bi-info-circle me-1"></i>
                  クリックして変数をテキストに挿入できます
                </small>
              </div>
            )}
          </div>
        );

      case 'code':
        return (
          <div>
            <textarea
              className="form-control font-monospace"
              value={value || property.defaultValue || ''}
              onChange={(e) => onChange(e.target.value)}
              placeholder={property.placeholder}
              rows={property.rows || 5}
              style={{ fontSize: '0.875rem' }}
            />
            {availableVariables.length > 0 && (
              <div className="mt-2 p-2 rounded bg-light border">
                <small className="text-muted fw-semibold d-flex align-items-center mb-2">
                  <i className="bi bi-lightning-charge me-1"></i>
                  利用可能な変数を挿入:
                </small>
                <div className="d-flex flex-wrap gap-1">
                  {availableVariables.map((variable) => {
                    const [nodeId, outputId] = variable.split('.');
                    return (
                      <button
                        key={variable}
                        type="button"
                        className="btn btn-outline-primary btn-sm d-flex align-items-center"
                        onClick={() => {
                          const currentValue = value || property.defaultValue || '';
                          onChange(currentValue + `{{${variable}}}`);
                        }}
                        style={{ fontSize: '0.7rem' }}
                        title={`${nodeId}の${outputId}を挿入`}
                      >
                        <i className="bi bi-plus-circle me-1"></i>
                        {`{{${variable}}}`}
                      </button>
                    );
                  })}
                </div>
                <small className="text-muted mt-1 d-block">
                  <i className="bi bi-info-circle me-1"></i>
                  クリックして変数をテキストに挿入できます
                </small>
              </div>
            )}
          </div>
        );

      case 'slider':
        return (
          <div>
            <div className="d-flex align-items-center gap-3">
              <input
                type="range"
                className="form-range flex-grow-1"
                value={value !== undefined ? value : property.defaultValue}
                onChange={(e) => onChange(Number(e.target.value))}
                min={property.min || 0}
                max={property.max || 100}
                step={property.step || 1}
              />
              <span className="badge bg-secondary" style={{ minWidth: '50px' }}>
                {value !== undefined ? value : property.defaultValue}
              </span>
            </div>
          </div>
        );

      default:
        return (
          <input
            type="text"
            className="form-control"
            value={value || property.defaultValue || ''}
            onChange={(e) => onChange(e.target.value)}
          />
        );
    }
  };

  return (
    <div className="mb-3">
      <label className="form-label d-flex align-items-center gap-2">
        <span>{property.name}</span>
        {property.required && <span className="text-danger">*</span>}
      </label>
      {renderInput()}
      {property.description && (
        <small className="form-text text-muted mt-1 d-block">
          {property.description}
        </small>
      )}
    </div>
  );
};

export default PropertyEditor;
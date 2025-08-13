import React from 'react';
import { StartNodeInput } from '../types/nodeTypes';

interface StartNodeInputsEditorProps {
  inputs: StartNodeInput[];
  onChange: (inputs: StartNodeInput[]) => void;
}

const INPUT_TYPE_OPTIONS = [
  { value: 'string', label: 'テキスト' },
  { value: 'image', label: '画像' },
  { value: 'pdf', label: 'PDF' },
  { value: 'file', label: 'ファイル' },
  { value: 'number', label: '数値' },
  { value: 'boolean', label: '真偽値' },
  { value: 'object', label: 'オブジェクト' }
];

const StartNodeInputsEditor: React.FC<StartNodeInputsEditorProps> = ({ inputs, onChange }) => {
  const addInput = () => {
    const newInput: StartNodeInput = {
      id: `input_${Date.now()}`,
      name: `入力${inputs.length + 1}`,
      type: 'string',
      description: '',
      required: true
    };
    onChange([...inputs, newInput]);
  };

  const updateInput = (index: number, field: keyof StartNodeInput, value: any) => {
    const updatedInputs = inputs.map((input, i) => 
      i === index ? { ...input, [field]: value } : input
    );
    onChange(updatedInputs);
  };

  const removeInput = (index: number) => {
    if (inputs.length > 1) {
      onChange(inputs.filter((_, i) => i !== index));
    }
  };

  return (
    <div className="mb-3">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <label className="form-label fw-semibold">
          <i className="bi bi-arrow-down-circle me-2"></i>
          入力定義
        </label>
        <button
          type="button"
          className="btn btn-outline-success btn-sm d-flex align-items-center"
          onClick={addInput}
        >
          <i className="bi bi-plus me-1"></i>
          入力を追加
        </button>
      </div>

      <div className="border rounded p-3">
        {inputs.map((input, index) => (
          <div key={input.id} className="mb-3 p-3 border rounded bg-light">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="mb-0">入力 {index + 1}</h6>
              {inputs.length > 1 && (
                <button
                  type="button"
                  className="btn btn-outline-danger btn-sm"
                  onClick={() => removeInput(index)}
                  title="この入力を削除"
                >
                  <i className="bi bi-trash"></i>
                </button>
              )}
            </div>

            <div className="row">
              <div className="col-md-6">
                <label className="form-label">名前 <span className="text-danger">*</span></label>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={input.name}
                  onChange={(e) => updateInput(index, 'name', e.target.value)}
                  placeholder="入力の名前"
                />
              </div>
              
              <div className="col-md-6">
                <label className="form-label">タイプ <span className="text-danger">*</span></label>
                <select
                  className="form-select form-select-sm"
                  value={input.type}
                  onChange={(e) => updateInput(index, 'type', e.target.value as StartNodeInput['type'])}
                >
                  {INPUT_TYPE_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-2">
              <label className="form-label">説明</label>
              <input
                type="text"
                className="form-control form-control-sm"
                value={input.description || ''}
                onChange={(e) => updateInput(index, 'description', e.target.value)}
                placeholder="この入力の説明（任意）"
              />
            </div>

            <div className="mt-2">
              <div className="form-check">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={`required-${input.id}`}
                  checked={input.required || false}
                  onChange={(e) => updateInput(index, 'required', e.target.checked)}
                />
                <label className="form-check-label" htmlFor={`required-${input.id}`}>
                  必須項目
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>

      <small className="form-text text-muted mt-2 d-block">
        <i className="bi bi-info-circle me-1"></i>
        スタートノードは複数の入力を受け取り、それらをオブジェクト形式で次のノードに渡します。
      </small>
    </div>
  );
};

export default StartNodeInputsEditor;
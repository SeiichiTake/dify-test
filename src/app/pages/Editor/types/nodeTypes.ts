export interface NodeInputDefinition {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'file' | 'image' | 'pdf' | 'any';
  required: boolean;
  description?: string;
  variable?: boolean; // 変数として他のノードから受け取れるか
}

export interface StartNodeInput {
  id: string;
  name: string;
  type: 'string' | 'image' | 'pdf' | 'file' | 'number' | 'boolean' | 'object';
  description?: string;
  required?: boolean;
}

export interface NodeOutputDefinition {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'file' | 'image' | 'pdf' | 'any';
  description?: string;
}

export interface NodePropertyDefinition {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'select' | 'textarea' | 'slider' | 'code';
  required: boolean;
  defaultValue: any;
  description?: string;
  options?: Array<{ value: string; label: string }>; // select用
  min?: number; // number/slider用
  max?: number; // number/slider用
  step?: number; // slider用
  placeholder?: string;
  rows?: number; // textarea用
  language?: string; // code用
}

export interface NodeTypeDefinition {
  id: string;
  name: string;
  category: string;
  icon: string;
  color: string;
  description: string;
  inputs?: NodeInputDefinition[];
  outputs?: NodeOutputDefinition[];
  properties?: NodePropertyDefinition[];
  defaultProperties: any;
  generateOutputs?: (properties: any) => NodeOutputDefinition[]; // 動的出力生成関数
}

export const NODE_CATEGORIES = {
  START: 'start',
  LLM: 'llm',
  IMAGE_ANALYSIS: 'image_analysis',
  LOGIC: 'logic',
  END: 'end'
} as const;

export const NODE_TYPES: NodeTypeDefinition[] = [
  // スタートノード
  {
    id: 'start',
    name: 'スタート',
    category: NODE_CATEGORIES.START,
    icon: 'bi-play-circle',
    color: '#28a745',
    description: 'ワークフローの開始点',
    defaultProperties: {
      name: 'スタート',
      inputs: [
        {
          id: 'input_1',
          name: '入力1',
          type: 'string',
          description: 'テキスト入力',
          required: true
        }
      ]
    },
    generateOutputs: (properties: any) => {
      if (properties.inputs && Array.isArray(properties.inputs)) {
        return properties.inputs.map((input: StartNodeInput) => ({
          id: input.id,
          name: input.name,
          type: input.type,
          description: input.description || `${input.name}の値`
        }));
      }
      // フォールバック: デフォルトの単一出力
      return [
        { id: 'output', name: '出力', type: 'string', description: 'ワークフローの入力データ' }
      ];
    },
    properties: [
      {
        id: 'name',
        name: '名前',
        type: 'string',
        required: true,
        defaultValue: 'スタート',
        description: 'ノードの名前'
      }
    ]
  },

  // LLMノード
  {
    id: 'llm',
    name: 'LLM',
    category: NODE_CATEGORIES.LLM,
    icon: 'bi-chat-dots',
    color: '#007bff',
    description: '大規模言語モデルを使用してテキストを生成',
    defaultProperties: {
      model: 'gpt-4o',
      temperature: 0.7,
      maxTokens: 4000,
      systemPrompt: 'あなたは親切で有能なアシスタントです。',
      userPrompt: '{{input}}について詳しく説明してください。',
  outputType: 'string'
    },
    inputs: [
      { id: 'input', name: '入力', type: 'any', required: true, variable: true, description: '処理するデータ' }
    ],
    outputs: [
      { id: 'output', name: '出力', type: 'string', description: 'LLMの応答' }
    ],
    properties: [
      {
        id: 'model',
        name: 'モデル',
        type: 'select',
        required: true,
        defaultValue: 'gpt-4o',
        options: [
          { value: 'gpt-4o', label: 'GPT-4o' },
          { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
          { value: 'claude-3-sonnet', label: 'Claude 3 Sonnet' },
          { value: 'claude-3-haiku', label: 'Claude 3 Haiku' },
          { value: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro' },
          { value: 'whisper', label: 'Whisper (音声認識)' }
        ]
      },
      {
        id: 'systemPrompt',
        name: 'システムプロンプト',
        type: 'textarea',
        required: false,
        defaultValue: 'あなたは親切で有能なアシスタントです。',
        rows: 3,
        description: 'AIの役割や行動指針を定義'
      },
      {
        id: 'userPrompt',
        name: 'ユーザープロンプト',
        type: 'code',
        required: true,
        defaultValue: '{{input}}について詳しく説明してください。',
        language: 'text',
        rows: 5,
        description: '{{変数名}}で他ノードの出力を参照可能'
      },
      {
        id: 'temperature',
        name: 'Temperature',
        type: 'slider',
        required: true,
        defaultValue: 0.7,
        min: 0,
        max: 2,
        step: 0.1,
        description: '出力のランダム性（0=決定的、2=創造的）'
      },
      {
        id: 'maxTokens',
        name: '最大トークン数',
        type: 'number',
        required: true,
        defaultValue: 4000,
        min: 1,
        max: 8000,
        description: '生成するテキストの最大長'
      },
      {
        id: 'outputType',
        name: '出力タイプ',
        type: 'select',
        required: true,
  defaultValue: 'string',
        options: [
          { value: 'string', label: 'テキスト' },
          { value: 'image', label: '画像' },
          { value: 'pdf', label: 'PDF' }
        ],
        description: '生成する出力の形式'
      }
    ]
  },

  // 画像解析ノード
  {
    id: 'object_detection',
    name: '物体検出',
    category: NODE_CATEGORIES.IMAGE_ANALYSIS,
    icon: 'bi-eye',
    color: '#e74c3c',
    description: 'YOLO等のモデルで画像から物体を検出',
    defaultProperties: {
      model: 'yolo_v8',
      confidence: 0.5
    },
    inputs: [
      { id: 'image', name: '画像', type: 'image', required: true, variable: true, description: '解析する画像' }
    ],
    outputs: [
      { id: 'detections', name: '検出結果', type: 'array', description: '検出された物体のリスト' },
      { id: 'annotated_image', name: '注釈付き画像', type: 'image', description: 'バウンディングボックス付きの画像' }
    ],
    properties: [
      {
        id: 'model',
        name: 'モデル',
        type: 'select',
        required: true,
        defaultValue: 'yolo_v8',
        options: [
          { value: 'yolo_v8', label: 'YOLO v8' },
          { value: 'yolo_v7', label: 'YOLO v7' },
          { value: 'yolo_v5', label: 'YOLO v5' },
          { value: 'faster_rcnn', label: 'Faster R-CNN' },
          { value: 'ssd', label: 'SSD MobileNet' },
          { value: 'efficientdet', label: 'EfficientDet' }
        ],
        description: '使用する物体検出モデル'
      },
      {
        id: 'confidence',
        name: '信頼度閾値',
        type: 'slider',
        required: true,
        defaultValue: 0.5,
        min: 0.1,
        max: 1.0,
        step: 0.1,
        description: '検出結果の最小信頼度'
      }
    ]
  },

  // 画像分類ノード
  {
    id: 'image_classification',
    name: '画像分類',
    category: NODE_CATEGORIES.IMAGE_ANALYSIS,
    icon: 'bi-tags',
    color: '#e74c3c',
    description: '画像の内容を分類・カテゴリ化',
    defaultProperties: {
      model: 'resnet50',
      topK: 5
    },
    inputs: [
      { id: 'image', name: '画像', type: 'image', required: true, variable: true, description: '分類する画像' }
    ],
    outputs: [
      { id: 'predictions', name: '予測結果', type: 'array', description: '分類結果と信頼度のリスト' },
      { id: 'top_class', name: '最高スコア', type: 'string', description: '最も可能性の高いクラス' }
    ],
    properties: [
      {
        id: 'model',
        name: 'モデル',
        type: 'select',
        required: true,
        defaultValue: 'resnet50',
        options: [
          { value: 'resnet50', label: 'ResNet-50' },
          { value: 'resnet101', label: 'ResNet-101' },
          { value: 'efficientnet_b0', label: 'EfficientNet-B0' },
          { value: 'efficientnet_b7', label: 'EfficientNet-B7' },
          { value: 'inception_v3', label: 'Inception v3' },
          { value: 'mobilenet_v2', label: 'MobileNet v2' }
        ],
        description: '使用する画像分類モデル'
      },
      {
        id: 'topK',
        name: '上位K個',
        type: 'number',
        required: true,
        defaultValue: 5,
        min: 1,
        max: 20,
        description: '出力する予測結果の上位件数'
      }
    ]
  },

  // OCRノード
  {
    id: 'ocr',
    name: 'OCR（文字認識）',
    category: NODE_CATEGORIES.IMAGE_ANALYSIS,
    icon: 'bi-file-text',
    color: '#e74c3c',
    description: '画像から文字を抽出・認識',
    defaultProperties: {
      language: 'japanese'
    },
    inputs: [
      { id: 'image', name: '画像', type: 'image', required: true, variable: true, description: 'テキストが含まれる画像' }
    ],
    outputs: [
      { id: 'text', name: '抽出テキスト', type: 'string', description: '認識された文字列' },
      { id: 'words', name: '単語リスト', type: 'array', description: '認識された単語と位置情報' }
    ],
    properties: [
      {
        id: 'language',
        name: '言語',
        type: 'select',
        required: true,
        defaultValue: 'japanese',
        options: [
          { value: 'japanese', label: '日本語' },
          { value: 'english', label: '英語' },
          { value: 'chinese', label: '中国語' },
          { value: 'korean', label: '韓国語' },
          { value: 'auto', label: '自動検出' }
        ],
        description: '認識する文字の言語'
      }
    ]
  },

  // 条件分岐ノード
  {
    id: 'if_else',
    name: 'IF/ELSE',
    category: NODE_CATEGORIES.LOGIC,
    icon: 'bi-diagram-3',
    color: '#fd7e14',
    description: '入力値を条件で評価し、True/Falseに分岐',
    defaultProperties: {
      operator: 'equals',
      compareValue: '',
      customCondition: '{{input}} > 0'
    },
    inputs: [
      { id: 'input', name: '入力', type: 'any', required: true, variable: true, description: '条件判定する入力値' }
    ],
    outputs: [
      { id: 'true', name: 'True', type: 'any', description: '条件が真の場合、入力値をそのまま出力' },
      { id: 'false', name: 'False', type: 'any', description: '条件が偽の場合、入力値をそのまま出力' }
    ],
    properties: [
      {
        id: 'operator',
        name: '条件演算子',
        type: 'select',
        required: true,
        defaultValue: 'equals',
        options: [
          { value: 'equals', label: '等しい (=)' },
          { value: 'not_equals', label: '等しくない (≠)' },
          { value: 'greater_than', label: 'より大きい (>)' },
          { value: 'less_than', label: 'より小さい (<)' },
          { value: 'greater_equal', label: '以上 (≥)' },
          { value: 'less_equal', label: '以下 (≤)' },
          { value: 'contains', label: '含む (文字列)' },
          { value: 'not_contains', label: '含まない (文字列)' },
          { value: 'is_empty', label: '空である' },
          { value: 'is_not_empty', label: '空でない' },
          { value: 'custom', label: 'カスタム条件式' }
        ],
        description: '入力値に適用する条件演算子'
      },
      {
        id: 'compareValue',
        name: '比較値',
        type: 'string',
        required: false,
        defaultValue: '',
        description: '比較対象の値（演算子が「空である」「空でない」以外の場合に使用）',
        placeholder: '例: 100, "テスト", true'
      },
      {
        id: 'customCondition',
        name: 'カスタム条件式',
        type: 'code',
        required: false,
        defaultValue: '{{input}} > 0',
        language: 'javascript',
        rows: 3,
        description: 'カスタム条件選択時の判定式（{{input}}で入力値を参照）',
        placeholder: '例: {{input}} > 100 && {{input}} < 1000'
      }
    ]
  },

  // エンドノード
  {
    id: 'end',
    name: 'エンド',
    category: NODE_CATEGORIES.END,
    icon: 'bi-stop-circle',
    color: '#dc3545',
    description: 'ワークフローの終了点',
    defaultProperties: {
  outputFormat: 'string'
    },
    inputs: [
      { id: 'result', name: '結果', type: 'any', required: true, variable: true, description: '最終的な出力' }
    ],
    properties: [
      {
        id: 'outputFormat',
        name: '出力形式',
        type: 'select',
        required: true,
  defaultValue: 'string',
        options: [
          { value: 'string', label: 'テキスト' },
          { value: 'json', label: 'JSON' },
          { value: 'html', label: 'HTML' }
        ]
      }
    ]
  }
];

export const getNodeTypeById = (id: string): NodeTypeDefinition | undefined => {
  return NODE_TYPES.find(nodeType => nodeType.id === id);
};

export const getNodeTypesByCategory = (category: string): NodeTypeDefinition[] => {
  return NODE_TYPES.filter(nodeType => nodeType.category === category);
};

export const getNodeOutputs = (nodeType: string, properties?: any): NodeOutputDefinition[] => {
  const nodeDefinition = getNodeTypeById(nodeType);
  if (!nodeDefinition) return [];

  // 動的出力生成関数がある場合はそれを使用
  if (nodeDefinition.generateOutputs && properties) {
    return nodeDefinition.generateOutputs(properties);
  }

  // 静的出力定義を返す
  return nodeDefinition.outputs || [];
};
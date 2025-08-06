# Dify Clone - アーキテクチャー図

## 📁 プロジェクト構造

```
dify-test/
├── 📄 index.html                    # Viteエントリーポイント
├── 📄 package.json                  # 依存関係管理
├── 📄 tsconfig.json                 # TypeScript設定
├── 📄 vite.config.ts                # Viteビルド設定
├── 📄 ARCHITECTURE.md               # このファイル
├── 📁 node_modules/                 # 依存パッケージ
├── 📁 dist/                         # ビルド成果物
└── 📁 src/
    ├── 📄 index.tsx                 # Reactエントリーポイント
    └── 📁 app/
        ├── 📄 App.tsx               # メインアプリケーション
        ├── 📄 App.css               # グローバルスタイル
        ├── 📄 router.tsx            # ルーティング設定
        ├── 📁 layout/               # レイアウトコンポーネント
        │   ├── 📄 AppLayout.tsx     # メインレイアウト
        │   ├── 📄 AppLayout.css
        │   ├── 📄 Header.tsx        # ヘッダー
        │   ├── 📄 Header.css
        │   ├── 📄 Sidebar.tsx       # サイドバー
        │   ├── 📄 Sidebar.css
        │   ├── 📄 StatusBar.tsx     # ステータスバー
        │   └── 📄 StatusBar.css
        └── 📁 pages/                # ページコンポーネント
            ├── 📁 WorkflowEditor/   # ワークフロー編集
            │   ├── 📄 index.tsx
            │   ├── 📄 WorkflowEditor.css
            │   ├── 📄 EditorCanvas.tsx
            │   ├── 📄 EditorCanvas.css
            │   ├── 📄 NodePalette.tsx
            │   ├── 📄 NodePalette.css
            │   ├── 📄 PropertyPanel.tsx
            │   └── 📄 PropertyPanel.css
            ├── 📁 WorkflowList/     # ワークフロー一覧
            │   ├── 📄 index.tsx
            │   ├── 📄 WorkflowList.css
            │   ├── 📄 WorkflowCard.tsx
            │   ├── 📄 WorkflowCard.css
            │   ├── 📄 CreateDialog.tsx
            │   └── 📄 CreateDialog.css
            ├── 📁 Execution/        # 実行画面
            │   ├── 📄 index.tsx
            │   ├── 📄 Execution.css
            │   ├── 📄 ExecutionView.tsx
            │   ├── 📄 ExecutionView.css
            │   ├── 📄 LogViewer.tsx
            │   └── 📄 LogViewer.css
            └── 📁 Settings/         # 設定画面
                ├── 📄 index.tsx
                ├── 📄 Settings.css
                ├── 📄 ApiKeys.tsx
                ├── 📄 ApiKeys.css
                ├── 📄 UserPrefs.tsx
                └── 📄 UserPrefs.css
```

## 🏗️ アーキテクチャー概要

```mermaid
graph TB
    subgraph "🌐 Browser"
        UI[User Interface]
    end
    
    subgraph "⚡ Vite Dev Server"
        VS[Vite Server<br/>Port: 3000]
    end
    
    subgraph "⚛️ React Application"
        APP[App.tsx<br/>Main Component]
        ROUTER[router.tsx<br/>Route Configuration]
        
        subgraph "🎨 Layout Layer"
            LAYOUT[AppLayout.tsx]
            HEADER[Header.tsx]
            SIDEBAR[Sidebar.tsx]
            STATUS[StatusBar.tsx]
        end
        
        subgraph "📄 Page Layer"
            WF_LIST[WorkflowList<br/>ワークフロー一覧]
            WF_EDITOR[WorkflowEditor<br/>ワークフロー編集]
            EXECUTION[Execution<br/>実行画面]
            SETTINGS[Settings<br/>設定画面]
        end
        
        subgraph "🧩 Component Layer"
            CANVAS[EditorCanvas<br/>編集キャンバス]
            PALETTE[NodePalette<br/>ノードパレット]
            PROPS[PropertyPanel<br/>プロパティパネル]
            CARDS[WorkflowCard<br/>ワークフローカード]
            DIALOG[CreateDialog<br/>作成ダイアログ]
            EXEC_VIEW[ExecutionView<br/>実行状況]
            LOGS[LogViewer<br/>ログビューア]
            API_KEYS[ApiKeys<br/>APIキー管理]
            USER_PREFS[UserPrefs<br/>ユーザー設定]
        end
    end
    
    UI --> VS
    VS --> APP
    APP --> ROUTER
    ROUTER --> LAYOUT
    LAYOUT --> HEADER
    LAYOUT --> SIDEBAR
    LAYOUT --> STATUS
    LAYOUT --> WF_LIST
    LAYOUT --> WF_EDITOR
    LAYOUT --> EXECUTION
    LAYOUT --> SETTINGS
    
    WF_EDITOR --> CANVAS
    WF_EDITOR --> PALETTE
    WF_EDITOR --> PROPS
    WF_LIST --> CARDS
    WF_LIST --> DIALOG
    EXECUTION --> EXEC_VIEW
    EXECUTION --> LOGS
    SETTINGS --> API_KEYS
    SETTINGS --> USER_PREFS
```

## 🔄 データフロー

```mermaid
graph LR
    subgraph "📊 State Management"
        STATE[React State<br/>useState, useEffect]
        PROPS[Props<br/>Component Communication]
    end
    
    subgraph "🎯 User Actions"
        CLICK[Click Events]
        FORM[Form Submissions]
        ROUTE[Route Navigation]
    end
    
    subgraph "🔄 Component Updates"
        RENDER[Re-render]
        UPDATE[State Updates]
    end
    
    CLICK --> STATE
    FORM --> STATE
    ROUTE --> STATE
    STATE --> PROPS
    PROPS --> UPDATE
    UPDATE --> RENDER
    RENDER --> UI[UI Updates]
```

## 🎨 UI コンポーネント階層

```mermaid
graph TD
    APP[App.tsx] --> LAYOUT[AppLayout.tsx]
    LAYOUT --> HEADER[Header.tsx]
    LAYOUT --> SIDEBAR[Sidebar.tsx]
    LAYOUT --> MAIN[Main Content Area]
    LAYOUT --> STATUS[StatusBar.tsx]
    
    MAIN --> WF_LIST[WorkflowList]
    MAIN --> WF_EDITOR[WorkflowEditor]
    MAIN --> EXECUTION[Execution]
    MAIN --> SETTINGS[Settings]
    
    WF_LIST --> WF_CARD[WorkflowCard]
    WF_LIST --> CREATE_DLG[CreateDialog]
    
    WF_EDITOR --> CANVAS[EditorCanvas]
    WF_EDITOR --> PALETTE[NodePalette]
    WF_EDITOR --> PROP_PANEL[PropertyPanel]
    
    EXECUTION --> EXEC_VIEW[ExecutionView]
    EXECUTION --> LOG_VIEW[LogViewer]
    
    SETTINGS --> API_KEYS[ApiKeys]
    SETTINGS --> USER_PREFS[UserPrefs]
```

## 🛠️ 技術スタック

### 📦 Core Dependencies
- **React** `^19.1.0` - UIライブラリ
- **React DOM** `^19.1.0` - DOM操作
- **React Router DOM** `^7.6.3` - クライアントサイドルーティング

### 🔧 Development Tools
- **TypeScript** `^5.8.3` - 型安全性
- **Vite** `^7.0.3` - 高速ビルドツール
- **@vitejs/plugin-react** `^4.6.0` - React用Viteプラグイン

### 📝 Type Definitions
- **@types/react** `^19.1.8` - React型定義
- **@types/react-dom** `^19.1.6` - React DOM型定義

### 🎨 Styling
- **CSS Modules** - コンポーネントスコープCSS
- **Custom Properties** - CSS変数
- **Flexbox & Grid** - レイアウト
- **Animations** - CSS Transitions & Keyframes

### 🌐 Browser Support
- **ES2020** - モダンJavaScript
- **Module System** - ESModules
- **History API** - SPA routing

### 🏗️ Architecture Patterns
- **Component-Based** - 再利用可能なコンポーネント
- **Hooks Pattern** - useState, useEffect
- **Props Drilling** - 状態管理
- **CSS-in-JS** - スタイルコンポーネント分離

### 🔄 Build Process
1. **TypeScript Compilation** - 型チェック
2. **Vite Bundling** - モジュール最適化
3. **Hot Module Replacement** - 開発時リロード
4. **Tree Shaking** - 不要コード除去

### 📱 Features
- **Responsive Design** - モバイル対応
- **SPA Routing** - シングルページアプリケーション
- **Real-time Updates** - リアルタイム状態更新
- **Interactive UI** - ドラッグ&ドロップ
- **Form Validation** - フォーム検証
- **Error Handling** - エラーハンドリング
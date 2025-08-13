import React from "react";
import { Link } from "react-router-dom";

const Dashboard: React.FC = () => {
    const apps = [
        {
            id: 1,
            name: "画像解析デモ",
            description: "画像から情報を抽出します。",
            template: "image-analysis",
        },
        {
            id: 2,
            name: "文書生成デモ",
            description: "テーマに基づいて文書構成の提案と要約ドキュメントを生成します。",
            template: "document-generation",
        },
        {
            id: 3,
            name: "議事録作成デモ",
            description: "会議テキストから構造化された議事録を自動生成します。",
            template: "meeting-minutes",
        },
    ];

    return (
        <div>
            <h2>ダッシュボード</h2>
            <p>ノーコードツールへようこそ。</p>
            <Link to="/editor" className="btn btn-primary mb-4">
                新しいアプリを作成
            </Link>

            <h3>利用できるアプリ一覧</h3>
            <div className="row">
                {apps.map((app) => (
                    <div className="col-md-4 mb-4" key={app.id}>
                        <div className="card">
                            <div className="card-body">
                                <h5 className="card-title">{app.name}</h5>
                                <p className="card-text">{app.description}</p>
                                <Link
                                    to={`/editor/workflow/${app.template}`}
                                    className="btn btn-secondary me-2"
                                >
                                    編集
                                </Link>
                                <button className="btn btn-danger">削除</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;

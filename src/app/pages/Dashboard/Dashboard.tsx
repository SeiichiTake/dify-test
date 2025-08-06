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
            name: "議事録作成アプリ",
            description: "テキストから議事録を生成します。",
            template: "document-generation",
        },
        {
            id: 3,
            name: "製品説明文ジェネレーター",
            description: "製品情報から説明文を作成します。",
            template: "document-generation",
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

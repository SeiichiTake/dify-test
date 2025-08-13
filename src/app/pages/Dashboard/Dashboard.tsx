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
            id: 3,
            name: "条件分岐処理デモ",
            description: "数値入力に基づいて条件分岐処理を行います。",
            template: "conditional-processing",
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

import React from "react";

// ダッシュボードと同じアプリ情報を定義し、管理画面用に作成者、日付、利用回数を追加
const apps = [
    {
        id: 1,
        name: "画像解析デモ",
        creator: "佐藤花子",
        creationDate: "2025-06-01",
        lastEditedDate: "2025-07-20",
        usageCount: 120,
    },
    {
        id: 2,
        name: "議事録作成アプリ",
        creator: "鈴木一郎",
        creationDate: "2025-04-10",
        lastEditedDate: "2025-07-25",
        usageCount: 85,
    },
    {
        id: 3,
        name: "製品説明文ジェネレーター",
        creator: "高橋真",
        creationDate: "2025-05-05",
        lastEditedDate: "2025-07-30",
        usageCount: 230,
    },
];

const Management: React.FC = () => {
    return (
        <div>
            <h2>管理画面</h2>
            <p>作成したアプリの利用状況を確認できます。</p>
            <table className="table">
                <thead>
                    <tr>
                        <th>アプリ名</th>
                        <th>作成者</th>
                        <th>作成日</th>
                        <th>最終編集日</th>
                        <th>利用回数</th>
                    </tr>
                </thead>
                <tbody>
                    {apps.map((app) => (
                        <tr key={app.id}>
                            <td>{app.name}</td>
                            <td>{app.creator}</td>
                            <td>{app.creationDate}</td>
                            <td>{app.lastEditedDate}</td>
                            <td>{app.usageCount}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Management;

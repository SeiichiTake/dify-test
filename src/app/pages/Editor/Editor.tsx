import React from "react";
import { Link } from "react-router-dom";

const Editor: React.FC = () => {
    return (
        <div>
            <h2>アプリ開発</h2>
            <p>テンプレートから新しいアプリを作成します。</p>
            <div className="row">
                <div className="col-md-6 mb-4">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title">画像解析アプリ</h5>
                            <p className="card-text">
                                画像を分析するアプリを作成します。
                            </p>
                            <Link
                                to="/editor/workflow/image-analysis"
                                className="btn btn-primary"
                            >
                                作成
                            </Link>
                        </div>
                    </div>
                </div>
                <div className="col-md-6 mb-4">
                    <div className="card">
                        <div className="card-body">
                            <h5 className="card-title">資料作成アプリ</h5>
                            <p className="card-text">
                                ドキュメントを生成するアプリを作成します。
                            </p>
                            <Link
                                to="/editor/workflow/document-generation"
                                className="btn btn-primary"
                            >
                                作成
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Editor;

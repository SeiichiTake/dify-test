import React from "react";
import { Link, Outlet } from "react-router-dom";

const AppLayout: React.FC = () => {
    return (
        <div>
            <nav className="navbar navbar-expand-lg navbar-light bg-light">
                <div className="container-fluid">
                    <Link className="navbar-brand" to="/">
                        No-Code Tool
                    </Link>
                    <div className="collapse navbar-collapse">
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <Link className="nav-link" to="/">
                                    ダッシュボード
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/editor">
                                    アプリ開発
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link className="nav-link" to="/management">
                                    管理画面
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
            <main className="container mt-4">
                <Outlet />
            </main>
        </div>
    );
};

export default AppLayout;

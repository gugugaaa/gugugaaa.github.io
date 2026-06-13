import React from 'react';
import { NavLink } from 'react-router-dom';
import './Topbar.css';

function Topbar() {
  return (
    <header className="topbar">
      <div className="topbar-logo">
        <span className="logo-text">熊立言</span>
      </div>
      <nav className="topbar-nav">
        <ul>
          <li>
            <NavLink 
              to="/" 
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
              end
            >
              主页
            </NavLink>
          </li>
          {/* 临时隐藏了博客按钮，以后再弄 */}
          <li>
            <NavLink
              to="/projects"
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              成果
            </NavLink>
          </li>
          <li>
            <NavLink 
              to="/gallery" 
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              照片墙
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}

export default Topbar;

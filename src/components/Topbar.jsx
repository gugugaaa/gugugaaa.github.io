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
          <li>
            <NavLink 
              to="/blog" 
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              博客
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/projects"
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              项目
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

import React from 'react';
import './Sidebar.css';

function Sidebar({ children }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-profile">
        <div className="sidebar-avatar">
          <div className="sidebar-avatar">
            <img src="https://i.ibb.co/3yB8gMYr/image.jpg" alt="头像" className="avatar-placeholder" />
          </div>
        </div>
        <h1 className="sidebar-name">熊立言</h1>
        <p className="sidebar-subtitle">2005.01</p>
      </div>
      
      {children ? children : (
        <nav className="sidebar-nav">
          <ul>
            <li><a href="#education">教育背景</a></li>
            <li><a href="#experience">实验室经历</a></li>
            <li><a href="#projects">项目经历</a></li>
            <li><a href="#competitions">竞赛成果</a></li>
            <li><a href="#skills">技能与证书</a></li>
            <li><a href="#evaluation">自我评价</a></li>
          </ul>
        </nav>
      )}
      
      <div className="sidebar-contact">
        <a href="mailto:xly.broadly551@passinbox.com">Email</a>
        <a href="https://github.com/gugugaaa" target="_blank" rel="noreferrer">GitHub</a>
      </div>
    </aside>
  );
}

export default Sidebar;

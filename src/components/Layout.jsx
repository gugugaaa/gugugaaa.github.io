import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';

function Layout({ children, sidebarContent }) {
  return (
    <div className="layout-container">
      <Sidebar>{sidebarContent}</Sidebar>
      <div className="layout-content">
        {children}
      </div>
    </div>
  );
}

export default Layout;

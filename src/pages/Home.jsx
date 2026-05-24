import React from 'react';
import Sidebar from '../components/Sidebar';
import Resume from '../components/Resume';
import './Home.css';

function Home() {
  return (
    <div className="home-container">
      <Sidebar />
      <div className="home-content">
        <Resume />
      </div>
    </div>
  );
}

export default Home;

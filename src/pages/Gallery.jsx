import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import { galleryData } from '../utils/galleryData';
import '../pages/Home.css';
import './Gallery.css';

function Gallery() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [columns, setColumns] = useState(4);

  const openLightbox = (img) => {
    setSelectedImage(img);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setSelectedImage(null);
    document.body.style.overflow = '';
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && selectedImage) {
        closeLightbox();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage]);

  useEffect(() => {
    const updateColumns = () => {
      if (window.innerWidth <= 500) setColumns(1);
      else if (window.innerWidth <= 800) setColumns(2);
      else if (window.innerWidth <= 1200) setColumns(3);
      else setColumns(4);
    };

    updateColumns();
    window.addEventListener('resize', updateColumns);
    return () => window.removeEventListener('resize', updateColumns);
  }, []);

  const renderSection = (id, title, items) => {
    if (!items || items.length === 0) return null;

    const columnWrappers = Array.from({ length: columns }, () => []);
    items.forEach((item, index) => {
      columnWrappers[index % columns].push(item);
    });

    return (
      <div id={id} style={{ marginBottom: '40px' }}>
        <h2 className="gallery-section-title">{title}</h2>
        <div className="masonry">
          {columnWrappers.map((colItems, colIndex) => (
            <div key={colIndex} className="masonry-column">
              {colItems.map((item, itemIndex) => (
                <div 
                  key={`${id}-${colIndex}-${itemIndex}`} 
                  className="masonry-item" 
                  onClick={() => openLightbox(item)}
                >
                  <img src={item.url} alt={item.title || '照片'} loading="lazy" />
                  {item.title && (
                    <div className="caption">{item.title}</div>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="home-container">
      <Sidebar>
        <nav className="sidebar-nav">
          <ul>
            <li><a href="#awards">获奖</a></li>
            <li><a href="#projects">项目</a></li>
            <li><a href="#daily">日常</a></li>
          </ul>
        </nav>
      </Sidebar>
      
      <div className="home-content">
        <div className="gallery-container">
          {renderSection('awards', '获奖', galleryData.awards)}
          {renderSection('projects', '项目', galleryData.projects)}
          {renderSection('daily', '日常', galleryData.daily)}
        </div>
      </div>

      {/* Lightbox */}
      <div 
        className={`lightbox ${selectedImage ? 'active' : ''}`} 
        onClick={closeLightbox}
      >
        <span className="lightbox-close" onClick={closeLightbox}>&times;</span>
        {selectedImage && (
          <>
            <img src={selectedImage.url} alt={selectedImage.title || '放大照片'} onClick={e => e.stopPropagation()} />
            {selectedImage.title && <div className="lightbox-caption">{selectedImage.title}</div>}
          </>
        )}
      </div>
    </div>
  );
}

export default Gallery;

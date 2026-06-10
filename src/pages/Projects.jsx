import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { getProjects } from '../utils/projects';
import './Projects.css';

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadProjects() {
      const fetchedProjects = await getProjects();
      setProjects(fetchedProjects);
      setLoading(false);
    }

    loadProjects();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="projects-container">
          <h1 className="projects-title">项目</h1>
          <p className="projects-desc">加载中...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="projects-container">
        <h1 className="projects-title">项目</h1>
        <p className="projects-desc">这里主要展示各仓库 README 和 GitHub 链接，内容尽量保持和原仓库一致。</p>

        <div className="projects-list">
          {projects.map(project => (
            <Link to={`/projects/${project.slug}`} key={project.slug} className="project-card">
              <div className="project-card-header">
                <h2 className="project-card-title">{project.title}</h2>
                <span className="project-card-meta">{project.language}</span>
              </div>
              <p className="project-card-desc">{project.description}</p>
              {project.topics.length > 0 && (
                <div className="project-card-tags">
                  {project.topics.map(topic => (
                    <span key={topic} className="project-tag">{topic}</span>
                  ))}
                </div>
              )}
            </Link>
          ))}
        </div>
      </div>
    </Layout>
  );
}

export default Projects;

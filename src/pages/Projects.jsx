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
          <p className="projects-desc">加载中...</p>
        </div>
      </Layout>
    );
  }

  const groupedProjects = projects.reduce((groups, project) => {
    const groupKey = project.categoryKey || 'other';
    const groupLabel = project.categoryLabel || '其他';
    let group = groups.find(item => item.key === groupKey);

    if (!group) {
      group = { key: groupKey, label: groupLabel, items: [] };
      groups.push(group);
    }

    group.items.push(project);
    return groups;
  }, []);

  const sidebarContent = (
    <nav className="sidebar-nav">
      <ul>
        {groupedProjects.map(group => (
          <li key={group.key}><a href={`#${group.key}`}>{group.label}</a></li>
        ))}
      </ul>
    </nav>
  );

  return (
    <Layout sidebarContent={sidebarContent}>
      <div className="projects-container">
        {groupedProjects.map(group => (
          <div className="project-group" id={group.key} key={group.key}>
            <h2 className="project-group-title">{group.label}</h2>
            <div className="projects-list">
              {group.items.map(project => (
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
        ))}
      </div>
    </Layout>
  );
}

export default Projects;


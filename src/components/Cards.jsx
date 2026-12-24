import React from 'react';
import { Link } from 'react-router-dom';

const DEFAULT_THUMB = '/images/scratch-og.png';

export function ProjectCard({ project }) {
  return (
    <article className="project-card">
      <Link to={`/projects/${project.id}`} className="project-thumb-wrap">
        <img
          src={project.thumbnailUrl || DEFAULT_THUMB}
          alt={project.title}
          loading="lazy"
        />
      </Link>
      <div className="thumbnail-info">
        <Link to={`/projects/${project.id}`} className="thumbnail-title" title={project.title}>
          {project.title}
        </Link>
        <Link to={`/users/${project.ownerId}`} className="thumbnail-creator">
          {project.authorName}
        </Link>
      </div>
    </article>
  );
}

export function StudioCard({ studio }) {
  return (
    <article className="project-card studio-card">
      <Link to={`/studios/${studio.id}`} className="project-thumb-wrap">
        <img
          src={studio.thumbnailUrl || DEFAULT_THUMB}
          alt={studio.title}
          loading="lazy"
        />
      </Link>
      <div className="thumbnail-info">
        <Link to={`/studios/${studio.id}`} className="thumbnail-title" title={studio.title}>
          {studio.title}
        </Link>
      </div>
    </article>
  );
}

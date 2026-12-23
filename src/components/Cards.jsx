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
      <div className="project-card-info">
        <Link to={`/users/${project.ownerId}`}>
          <img
            src={project.authorAvatar || '/images/emoji/meow.png'}
            alt={project.authorName}
            className="project-card-avatar"
          />
        </Link>
        <div className="project-card-meta">
          <Link to={`/projects/${project.id}`} className="project-card-title" title={project.title}>
            {project.title}
          </Link>
          <Link to={`/users/${project.ownerId}`} className="project-card-author">
            {project.authorName}
          </Link>
          <div className="project-card-stats">
            <span title="Loves">
              <img src="/svgs/project/love-red.svg" alt="Loves" />
              {project.lovesCount || 0}
            </span>
            <span title="Favorites">
              <img src="/svgs/project/fav-yellow.svg" alt="Favorites" />
              {project.favoritesCount || 0}
            </span>
            <span title="Views">
              <img src="/svgs/project/views-gray.svg" alt="Views" />
              {project.viewsCount || 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function StudioCard({ studio }) {
  const count = Array.isArray(studio.projectIds) ? studio.projectIds.length : 0;
  return (
    <article className="project-card">
      <Link to={`/studios/${studio.id}`} className="project-thumb-wrap">
        <img
          src={studio.thumbnailUrl || DEFAULT_THUMB}
          alt={studio.title}
          loading="lazy"
        />
      </Link>
      <div className="project-card-info">
        <img
          src="/svgs/studio.svg"
          alt="Studio"
          className="project-card-avatar"
          style={{ padding: 4 }}
        />
        <div className="project-card-meta">
          <Link to={`/studios/${studio.id}`} className="project-card-title" title={studio.title}>
            {studio.title}
          </Link>
          <span className="project-card-author">Hosted by {studio.hostName}</span>
          <div className="project-card-stats">
            <span>{count} projects</span>
            <span>{studio.followersCount || 0} followers</span>
          </div>
        </div>
      </div>
    </article>
  );
}

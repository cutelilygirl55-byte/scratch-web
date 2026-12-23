import React, { useMemo } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useScratch } from '../context/ScratchContext';
import { ProjectCard, StudioCard } from '../components/Cards';

const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'animations', label: 'Animations' },
  { id: 'art', label: 'Art' },
  { id: 'games', label: 'Games' },
  { id: 'music', label: 'Music' },
  { id: 'stories', label: 'Stories' },
  { id: 'tutorials', label: 'Tutorials' }
];

export default function ExploreSearchPage() {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { publicProjects, studios } = useScratch();

  const isSearch = location.pathname.startsWith('/search');
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const tab = searchParams.get('tab') === 'studios' ? 'studios' : 'projects';
  const category = searchParams.get('category') || 'all';
  const sort = searchParams.get('sort') || 'trending';

  function updateParam(key, val) {
    const next = new URLSearchParams(searchParams);
    next.set(key, val);
    setSearchParams(next);
  }

  const filteredProjects = useMemo(() => {
    let list = [...publicProjects];
    if (category !== 'all') {
      list = list.filter((p) => (p.category || 'games') === category);
    }
    if (q) {
      list = list.filter(
        (p) =>
          (p.title || '').toLowerCase().includes(q) ||
          (p.authorName || '').toLowerCase().includes(q) ||
          (p.instructions || '').toLowerCase().includes(q)
      );
    }
    if (sort === 'popular') {
      list.sort((a, b) => Number(b.lovesCount || 0) - Number(a.lovesCount || 0));
    } else if (sort === 'recent') {
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    } else {
      list.sort(
        (a, b) =>
          Number(b.lovesCount || 0) * 3 +
          Number(b.viewsCount || 0) -
          (Number(a.lovesCount || 0) * 3 + Number(a.viewsCount || 0))
      );
    }
    return list;
  }, [publicProjects, category, q, sort]);

  const filteredStudios = useMemo(() => {
    let list = [...studios];
    if (category !== 'all') {
      list = list.filter((s) => s.category === 'all' || s.category === category);
    }
    if (q) {
      list = list.filter(
        (s) =>
          (s.title || '').toLowerCase().includes(q) ||
          (s.description || '').toLowerCase().includes(q) ||
          (s.hostName || '').toLowerCase().includes(q)
      );
    }
    if (sort === 'recent') {
      list.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    } else {
      list.sort((a, b) => Number(b.followersCount || 0) - Number(a.followersCount || 0));
    }
    return list;
  }, [studios, category, q, sort]);

  return (
    <div className="scratch-container">
      <div className="explore-header">
        <h1>{isSearch ? (q ? `Search Results for "${searchParams.get('q')}"` : 'Search') : 'Explore'}</h1>

        <div className="explore-tabs-row">
          <div className="tab-pills">
            <button
              type="button"
              className={`pill-btn ${tab === 'projects' ? 'active' : ''}`}
              onClick={() => updateParam('tab', 'projects')}
            >
              Projects ({filteredProjects.length})
            </button>
            <button
              type="button"
              className={`pill-btn ${tab === 'studios' ? 'active' : ''}`}
              onClick={() => updateParam('tab', 'studios')}
            >
              Studios ({filteredStudios.length})
            </button>
          </div>

          <div>
            <label style={{ fontWeight: 800, marginRight: 8, fontSize: '0.9rem' }}>Sort by:</label>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              style={{
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid var(--scratch-border)',
                fontWeight: 700
              }}
            >
              <option value="trending">Trending</option>
              <option value="popular">Popular</option>
              <option value="recent">Recent</option>
            </select>
          </div>
        </div>

        <div className="tab-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`pill-btn ${category === c.id ? 'active' : ''}`}
              onClick={() => updateParam('category', c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'projects' ? (
        filteredProjects.length === 0 ? (
          <div className="scratch-box">
            <div className="scratch-box-body" style={{ textAlign: 'center', padding: 40, fontWeight: 700 }}>
              No shared projects matched this filter yet. Try another category or create your own!
            </div>
          </div>
        ) : (
          <div className="cards-row">
            {filteredProjects.map((p) => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )
      ) : filteredStudios.length === 0 ? (
        <div className="scratch-box">
          <div className="scratch-box-body" style={{ textAlign: 'center', padding: 40, fontWeight: 700 }}>
            No studios matched your search.
          </div>
        </div>
      ) : (
        <div className="cards-row">
          {filteredStudios.map((s) => (
            <StudioCard key={s.id} studio={s} />
          ))}
        </div>
      )}
    </div>
  );
}

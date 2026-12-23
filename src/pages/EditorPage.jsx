import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useScratch } from '../context/ScratchContext';
import ScratchGuiHost from '../components/ScratchGuiHost';

export default function EditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, authReady, updateProjectRecord } = useScratch();
  const [activeId, setActiveId] = useState(id || '0');
  const [projectMeta, setProjectMeta] = useState(null);

  useEffect(() => {
    setActiveId(id || '0');
  }, [id]);

  useEffect(() => {
    if (!authReady) return;
    if (!activeId || activeId === '0') {
      setProjectMeta(null);
      return;
    }
    if (!currentUser) {
      let mounted = true;
      fetch(`/api/public/projects/${encodeURIComponent(activeId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (mounted && d) setProjectMeta(d);
        })
        .catch(() => {});
      return () => {
        mounted = false;
      };
    }
    const unsub = onSnapshot(
      doc(db, 'projects', activeId),
      (snap) => {
        if (snap.exists()) {
          setProjectMeta({ id: snap.id, ...snap.data() });
        }
      },
      () => {}
    );
    return () => unsub();
  }, [activeId, currentUser, authReady]);

  async function handleShareFromEditor() {
    if (!activeId || activeId === '0') return;
    await updateProjectRecord(activeId, { isPublic: true });
    navigate(`/projects/${activeId}?shared=1`);
  }

  function handleSavedProjectId(newId) {
    setActiveId(newId);
    if (String(id || '0') !== String(newId)) {
      navigate(`/projects/${newId}/editor`, { replace: true });
    }
  }

  return (
    <div className="editor-fullscreen-shell">
      <ScratchGuiHost
        mode="editor"
        projectId={activeId}
        projectMeta={projectMeta}
        onNavigate={(to) => navigate(to)}
        onProjectSavedId={handleSavedProjectId}
        onShareProject={handleShareFromEditor}
      />
    </div>
  );
}

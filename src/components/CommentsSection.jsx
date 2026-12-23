import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useScratch } from '../context/ScratchContext';
import { renderCommentWithEmojis, SCRATCH_EMOJIS } from '../utils/scratchEmojis';

function formatRelativeDate(iso) {
  if (!iso) return 'just now';
  const diffSec = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} min ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} hours ago`;
  return `${Math.floor(diffSec / 86400)} days ago`;
}

export default function CommentsSection({ targetType, targetId }) {
  const { currentUser, userProfile, postComment, deleteComment } = useScratch();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(true);
  const [replyToId, setReplyToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!targetId) return;
    if (!currentUser) {
      let active = true;
      fetch(
        `/api/public/comments?targetType=${encodeURIComponent(targetType)}&targetId=${encodeURIComponent(targetId)}`
      )
        .then((r) => (r.ok ? r.json() : { comments: [] }))
        .then((d) => {
          if (active) setComments(d.comments || []);
        })
        .catch(() => {});
      return () => {
        active = false;
      };
    }

    const q = query(
      collection(db, 'comments'),
      where('targetType', '==', targetType),
      where('targetId', '==', targetId)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        setComments(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'comments')
    );
    return () => unsub();
  }, [targetType, targetId, currentUser]);

  async function handlePostMain(e) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    setSubmitting(true);
    try {
      const id = await postComment({ targetType, targetId, parentId: '', content: text });
      if (id) setText('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePostReply(e, parentId) {
    e.preventDefault();
    if (!replyText.trim() || submitting) return;
    setSubmitting(true);
    try {
      const id = await postComment({
        targetType,
        targetId,
        parentId,
        content: replyText
      });
      if (id) {
        setReplyText('');
        setReplyToId(null);
      }
    } finally {
      setSubmitting(false);
    }
  }

  const topLevel = comments.filter((c) => !c.parentId);
  const repliesByParent = comments.reduce((acc, c) => {
    if (c.parentId) {
      acc[c.parentId] = acc[c.parentId] || [];
      acc[c.parentId].push(c);
    }
    return acc;
  }, {});

  return (
    <section className="scratch-box" style={{ marginTop: 24 }}>
      <div className="scratch-box-header">
        <h3>
          <img
            src="/svgs/comment.svg"
            alt=""
            style={{ width: 18, height: 18, verticalAlign: 'text-bottom', marginRight: 8 }}
          />
          Comments ({comments.length})
        </h3>
        <button
          type="button"
          className="btn-scratch btn-outline"
          style={{ padding: '5px 11px', fontSize: '0.8rem' }}
          onClick={() => setShowEmojis((v) => !v)}
        >
          {showEmojis ? 'Hide Scratch Emojis' : 'Scratch Emojis'}
        </button>
      </div>

      <div className="scratch-box-body">
        <form className="comment-composer" onSubmit={handlePostMain}>
          <img
            src={userProfile?.avatarUrl || currentUser?.photoURL || '/images/emoji/meow.png'}
            alt="Your avatar"
            className="project-card-avatar"
            style={{ width: 42, height: 42 }}
          />
          <div className="comment-composer-body">
            <textarea
              className="comment-textarea"
              maxLength={500}
              placeholder="Leave a constructive comment... (Try Scratch emojis like _meow_, _gobo_, _waffle_!)"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            {showEmojis && (
              <div className="emoji-picker-bar">
                {SCRATCH_EMOJIS.map((em) => (
                  <button
                    key={em.code}
                    type="button"
                    className="emoji-chip-btn"
                    onClick={() => setText((prev) => `${prev}${prev.endsWith(' ') || !prev ? '' : ' '}${em.code} `)}
                    title={`Insert ${em.code}`}
                  >
                    <img src={em.src} alt={em.label} />
                    <span>{em.label}</span>
                  </button>
                ))}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--scratch-muted)', fontWeight: 700 }}>
                {500 - text.length} characters left
              </span>
              <div style={{ display: 'flex', gap: 8 }}>
                {text && (
                  <button type="button" className="btn-scratch btn-outline" onClick={() => setText('')}>
                    Cancel
                  </button>
                )}
                <button type="submit" className="btn-scratch btn-blue" disabled={submitting || !text.trim()}>
                  {currentUser ? 'Post' : 'Sign in & Post'}
                </button>
              </div>
            </div>
          </div>
        </form>

        {topLevel.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--scratch-muted)', fontWeight: 700, margin: '18px 0' }}>
            No comments yet — be the first to say hello!
          </p>
        ) : (
          topLevel.map((c) => {
            const replies = (repliesByParent[c.id] || []).slice().reverse();
            return (
              <div key={c.id}>
                <div className="comment-item">
                  <Link to={`/users/${c.ownerId}`}>
                    <img
                      src={c.authorAvatar || '/images/emoji/meow.png'}
                      alt={c.authorName}
                      className="project-card-avatar"
                      style={{ width: 40, height: 40 }}
                    />
                  </Link>
                  <div className="comment-bubble">
                    <div className="comment-bubble-top">
                      <div>
                        <Link to={`/users/${c.ownerId}`} style={{ fontWeight: 900 }}>
                          {c.authorName}
                        </Link>{' '}
                        <span style={{ color: 'var(--scratch-muted)', marginLeft: 6 }}>
                          {formatRelativeDate(c.createdAt)}
                        </span>
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button
                          type="button"
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--scratch-blue)',
                            fontWeight: 800,
                            cursor: 'pointer'
                          }}
                          onClick={() => {
                            setReplyToId(replyToId === c.id ? null : c.id);
                            setReplyText(`@${c.authorName} `);
                          }}
                        >
                          Reply
                        </button>
                        {currentUser && currentUser.uid === c.ownerId && (
                          <button
                            type="button"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--scratch-red)',
                              fontWeight: 800,
                              cursor: 'pointer'
                            }}
                            onClick={() => deleteComment(c.id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="comment-text">{renderCommentWithEmojis(c.content)}</div>

                    {replyToId === c.id && (
                      <form
                        onSubmit={(e) => handlePostReply(e, c.id)}
                        style={{ marginTop: 10, display: 'flex', gap: 8 }}
                      >
                        <input
                          type="text"
                          maxLength={500}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={`Reply to @${c.authorName}...`}
                          style={{
                            flex: 1,
                            padding: '8px 12px',
                            borderRadius: 6,
                            border: '1px solid var(--scratch-border)'
                          }}
                        />
                        <button type="submit" className="btn-scratch btn-blue">
                          Reply
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {replies.length > 0 && (
                  <div className="comment-replies">
                    {replies.map((r) => (
                      <div key={r.id} className="comment-item" style={{ padding: '8px 0' }}>
                        <Link to={`/users/${r.ownerId}`}>
                          <img
                            src={r.authorAvatar || '/images/emoji/meow.png'}
                            alt={r.authorName}
                            className="project-card-avatar"
                            style={{ width: 32, height: 32 }}
                          />
                        </Link>
                        <div className="comment-bubble">
                          <div className="comment-bubble-top">
                            <div>
                              <Link to={`/users/${r.ownerId}`} style={{ fontWeight: 900 }}>
                                {r.authorName}
                              </Link>{' '}
                              <span style={{ color: 'var(--scratch-muted)', marginLeft: 6 }}>
                                {formatRelativeDate(r.createdAt)}
                              </span>
                            </div>
                            {currentUser && currentUser.uid === r.ownerId && (
                              <button
                                type="button"
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: 'var(--scratch-red)',
                                  fontWeight: 800,
                                  cursor: 'pointer'
                                }}
                                onClick={() => deleteComment(r.id)}
                              >
                                Delete
                              </button>
                            )}
                          </div>
                          <div className="comment-text">{renderCommentWithEmojis(r.content)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}

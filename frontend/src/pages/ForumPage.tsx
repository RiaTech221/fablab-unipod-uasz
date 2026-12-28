import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useApp } from '../context/AppContext';
import type { ForumReply, ForumTopic } from '../types';

export const ForumPage: React.FC = () => {
  const { user, setView, showToast } = useApp();
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [sort, setSort] = useState<'latest' | 'top'>('latest');
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Projets');
  const [body, setBody] = useState('');
  const [activeTopic, setActiveTopic] = useState<{ topic: ForumTopic; replies: ForumReply[] } | null>(null);
  const [replyText, setReplyText] = useState('');

  const loadTopics = async () => {
    try {
      const data = await apiRequest<{ topics: ForumTopic[] }>(`/api/forum/topics?sort=${sort}`);
      setTopics(data.topics || []);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  useEffect(() => {
    loadTopics();
  }, [sort]);

  const openTopic = async (id: number) => {
    try {
      const data = await apiRequest<{ topic: ForumTopic; replies: ForumReply[] }>(`/api/forum/topics/${id}`);
      setActiveTopic(data);
    } catch (e: any) {
      showToast(e.message, 'err');
    }
  };

  const handleCreateTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setView('auth');
      showToast('Connectez-vous pour publier un sujet.', 'err');
      return;
    }
    try {
      await apiRequest('/api/forum/topics', {
        method: 'POST',
        body: JSON.stringify({ title, category, body }),
      });
      showToast('Sujet publié !');
      setTitle('');
      setBody('');
      setShowNew(false);
      await loadTopics();
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTopic) return;
    if (!user) {
      setView('auth');
      return;
    }
    try {
      await apiRequest(`/api/forum/topics/${activeTopic.topic.id}/replies`, {
        method: 'POST',
        body: JSON.stringify({ body: replyText }),
      });
      setReplyText('');
      showToast('Réponse ajoutée !');
      await openTopic(activeTopic.topic.id);
    } catch (err: any) {
      showToast(err.message, 'err');
    }
  };

  return (
    <section className="view">
      <div className="hero-banner hero-compact">
        <div className="container hero-content">
          <div className="breadcrumb">Accueil &gt; Forum Communauté</div>
          <h1>Forum d&apos;entraide</h1>
          <p className="hero-desc">Posez vos questions machines, partagez vos réglages MakerCase et vos réalisations UASZ.</p>
        </div>
        <div className="hero-slant" aria-hidden="true" />
      </div>

      <div className="container page-pad">
        <div className="forum-toolbar">
          <div className="forum-tabs">
            <button type="button" className={`forum-tab ${sort === 'latest' ? 'active' : ''}`} onClick={() => setSort('latest')}>
              Récents
            </button>
            <button type="button" className={`forum-tab ${sort === 'top' ? 'active' : ''}`} onClick={() => setSort('top')}>
              Populaires
            </button>
          </div>
          <button type="button" className="btn btn-violet btn-sm" onClick={() => setShowNew(!showNew)}>
            + Nouveau sujet
          </button>
        </div>

        {showNew && (
          <form className="panel form-stack" style={{ marginBottom: 20 }} onSubmit={handleCreateTopic}>
            <h3>Nouvelle discussion</h3>
            <label>
              Titre *
              <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>
              Catégorie
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Projets">Projets</option>
                <option value="Machines">Machines</option>
                <option value="Designs & Modélisation">Designs &amp; Modélisation</option>
                <option value="Labs & Communauté">Labs &amp; Communauté</option>
              </select>
            </label>
            <label>
              Message *
              <textarea rows={3} required value={body} onChange={(e) => setBody(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-violet btn-sm">Publier</button>
          </form>
        )}

        <div className="forum-table">
          <div className="forum-tr forum-th">
            <span>Sujet</span>
            <span>Réponses</span>
            <span>Vues</span>
            <span>Catégorie</span>
          </div>
          {topics.map((t) => (
            <div key={t.id} className="forum-tr" style={{ cursor: 'pointer' }} onClick={() => openTopic(t.id)}>
              <span>
                {t.pinned ? '📌 ' : ''}
                <strong>{t.title}</strong>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>par {t.author_name}</div>
              </span>
              <span>{t.reply_count ?? 0}</span>
              <span>{t.views}</span>
              <span><span className="badge">{t.category}</span></span>
            </div>
          ))}
        </div>

        {activeTopic && (
          <div className="panel" style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3>{activeTopic.topic.title}</h3>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setActiveTopic(null)}>Fermer ✕</button>
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>
              Par <strong>{activeTopic.topic.author_name}</strong> · {activeTopic.topic.category} · {activeTopic.topic.views} vues
            </p>
            <p>{activeTopic.topic.body}</p>
            <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '16px 0' }} />
            <h4>Réponses ({activeTopic.replies.length})</h4>
            {activeTopic.replies.map((r) => (
              <div key={r.id} style={{ padding: '10px 12px', background: '#f0fdf4', borderRadius: 8, marginBottom: 8 }}>
                <strong style={{ fontSize: 13 }}>{r.author_name}</strong>
                <p style={{ margin: '4px 0 0', fontSize: 14 }}>{r.body}</p>
              </div>
            ))}
            <form className="form-stack" style={{ marginTop: 12 }} onSubmit={handleReply}>
              <textarea
                rows={2}
                required
                placeholder="Écrire une réponse..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
              <button type="submit" className="btn btn-violet btn-sm">Répondre</button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
};

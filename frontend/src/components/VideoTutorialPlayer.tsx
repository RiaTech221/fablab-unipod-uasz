import React from 'react';

interface VideoTutorialPlayerProps {
  videoUrl?: string | null;
  category?: string;
  lessonTitle?: string;
}

const DEFAULT_YOUTUBE_BY_CATEGORY: Record<string, string> = {
  'Impression 3D': 'https://www.youtube.com/watch?v=2vN5tN8hL4U',
  'Découpe Laser': 'https://www.youtube.com/watch?v=1bG4W6s1l4Y',
  'Fraiseuse CNC': 'https://www.youtube.com/watch?v=0A0k8x1zK2s',
  'Électronique': 'https://www.youtube.com/watch?v=fJWR7dBuc18',
  'Conception & Modélisation': 'https://www.youtube.com/watch?v=d3qGQ2utl2A',
};

export function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube-nocookie\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m && m[1]) return m[1];
  }
  return null;
}

export function resolveTutorialUrl(videoUrl?: string | null, category?: string): string {
  if (videoUrl && videoUrl.trim()) return videoUrl.trim();
  if (category && DEFAULT_YOUTUBE_BY_CATEGORY[category]) {
    return DEFAULT_YOUTUBE_BY_CATEGORY[category];
  }
  return DEFAULT_YOUTUBE_BY_CATEGORY['Impression 3D'];
}

export const VideoTutorialPlayer: React.FC<VideoTutorialPlayerProps> = ({
  videoUrl,
  category,
  lessonTitle,
}) => {
  const effectiveUrl = resolveTutorialUrl(videoUrl, category);
  const ytId = extractYouTubeId(effectiveUrl);
  const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(effectiveUrl);

  return (
    <div className="video-tutorial-box">
      <div className="video-tutorial-frame">
        {ytId ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}?rel=0`}
            title={lessonTitle || 'Tutoriel vidéo FabLab UniPod-UASZ'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        ) : isDirectVideo ? (
          <video controls preload="metadata" src={effectiveUrl} />
        ) : null}
      </div>
      <div className="video-tutorial-bar">
        <span>Tutoriel vidéo</span>
        <a href={effectiveUrl} target="_blank" rel="noopener noreferrer">
          Ouvrir sur YouTube ↗
        </a>
      </div>
    </div>
  );
};

import React from 'react';

interface VideoTutorialPlayerProps {
  videoUrl?: string | null;
  category?: string;
  lessonTitle?: string;
  lessonPosition?: number;
}

const DEFAULT_YOUTUBE_BY_CATEGORY: Record<string, string[]> = {
  'Impression 3D': [
    'https://www.youtube.com/watch?v=pQw6Y1bOWiU',
    'https://www.youtube.com/watch?v=ENDCemxyA1o',
  ],
  'Découpe Laser': [
    'https://www.youtube.com/watch?v=1v60MXHys1M',
    'https://www.youtube.com/watch?v=FTPBRzJ9Ulg',
  ],
  'Fraiseuse CNC': [
    'https://www.youtube.com/watch?v=pCepjX1hAKM',
    'https://www.youtube.com/watch?v=zXAneIn27Fs',
  ],
  'Électronique': [
    'https://www.youtube.com/watch?v=zu1lZvzSx58',
    'https://www.youtube.com/watch?v=ikwBLy8RLMw',
  ],
  'Conception & Modélisation': [
    'https://www.youtube.com/watch?v=VbAhkESCRFM',
    'https://www.youtube.com/watch?v=rBz988uf8Vw',
  ],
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

export function resolveTutorialUrl(
  videoUrl?: string | null,
  category?: string,
  lessonPosition = 1
): string {
  if (videoUrl && videoUrl.trim()) return videoUrl.trim();
  const list =
    (category && DEFAULT_YOUTUBE_BY_CATEGORY[category]) ||
    DEFAULT_YOUTUBE_BY_CATEGORY['Impression 3D'];
  const idx = Math.max(0, (lessonPosition - 1) % list.length);
  return list[idx];
}

export const VideoTutorialPlayer: React.FC<VideoTutorialPlayerProps> = ({
  videoUrl,
  category,
  lessonTitle,
  lessonPosition = 1,
}) => {
  const effectiveUrl = resolveTutorialUrl(videoUrl, category, lessonPosition);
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

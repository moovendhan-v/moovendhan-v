import { FiArrowUpRight } from 'react-icons/fi';
import { FaYoutube } from 'react-icons/fa6';
import { External, stagger } from './ui';
import Player from './player';
import { media } from '@/lib/media';
import type { Content } from '@/lib/schema';

type Video = Content['videos'][number];

export function FeaturedVideo({ video }: { video: Video }) {
  return (
    <div className="movie glass" data-reveal>
      <Player video={video} />
      <div className="videoInfo">
        <small><FaYoutube /> YouTube</small>
        <h3>{video.title}</h3>
        {video.description && <p>{video.description}</p>}
        <External className="btn" href={video.url}>Watch on YouTube <FiArrowUpRight /></External>
      </div>
    </div>
  );
}

export function VideoCards({ videos }: { videos: Video[] }) {
  return (
    <div className="videoGrid">
      {videos.map((video, i) => (
        <div className="glass videoCard" data-reveal style={stagger(i)} key={video.url}>
          <Player video={video} />
          <div className="caption">
            <h3><External href={video.url}>{video.title} <FiArrowUpRight /></External></h3>
            {video.description && <p>{video.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function ArticleRows({ articles }: { articles: Content['articles'] }) {
  return (
    <div className="list">
      {articles.map((a, i) => (
        <External className="article" data-reveal style={stagger(i)} key={a.href} href={a.href}>
          <img alt="" src={media(a.image)} loading="lazy" />
          <div>
            <small>{a.category}</small>
            <h3>{a.title}</h3>
          </div>
          <FiArrowUpRight />
        </External>
      ))}
    </div>
  );
}

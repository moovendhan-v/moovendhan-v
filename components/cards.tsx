import { FiArrowUpRight } from 'react-icons/fi';
import { FaYoutube } from 'react-icons/fa6';
import { External, stagger } from './ui';
import { media } from '@/lib/media';
import type { Content } from '@/lib/schema';

type Video = Content['videos'][number];

/** Handles youtu.be/ID, watch?v=ID and shorts/ID links. */
function Thumbnail({ video }: { video: Video }) {
  const url = new URL(video.url);
  const id = url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
  return (
    <div className="videoCover">
      <img src={video.image ? media(video.image) : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`} loading="lazy" alt="" />
      <FaYoutube aria-hidden />
    </div>
  );
}

export function FeaturedVideo({ video }: { video: Video }) {
  return (
    <External className="movie glass" data-reveal href={video.url}>
      <Thumbnail video={video} />
      <div className="videoInfo">
        <small><FaYoutube /> YouTube</small>
        <h3>{video.title}</h3>
        {video.description && <p>{video.description}</p>}
        <span className="btn">Watch on YouTube <FiArrowUpRight /></span>
      </div>
    </External>
  );
}

export function VideoCards({ videos }: { videos: Video[] }) {
  return (
    <div className="videoGrid">
      {videos.map((video, i) => (
        <External className="glass project" data-reveal style={stagger(i)} key={video.url} href={video.url}>
          <Thumbnail video={video} />
          <div className="caption"><h3>{video.title} <FiArrowUpRight /></h3></div>
        </External>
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

import { FiArrowUpRight, FiMapPin } from 'react-icons/fi';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import CopyEmail from './copy-email';
import { External } from './ui';
import { content } from '@/lib/content';
import { media } from '@/lib/media';

export default function Contact({ as: Heading = 'h2' }: { as?: 'h1' | 'h2' }) {
  const { profile, socials } = content;
  return (
    <section className="band contact" id="contact">
      <div data-reveal>
        <div className="location"><FiMapPin />{profile.location}</div>
        <Heading>Get in touch<em>.</em></Heading>
        <p>Have a project in mind or a question about my work?</p>
        <CopyEmail email={profile.email} />
        <div className="socialRow">
          <External href={socials.github}><FaGithub />GitHub<FiArrowUpRight /></External>
          <External href={socials.linkedin}><FaLinkedin />LinkedIn<FiArrowUpRight /></External>
        </div>
      </div>
      <img data-reveal src={media(profile.contactPhoto)} alt="" loading="lazy" />
    </section>
  );
}

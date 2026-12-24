import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BlogCardProps {
  title: string;
  excerpt: string;
  imageUrl: string;
  slug: string;
}

export default function BlogCard({ title, excerpt, imageUrl, slug }: BlogCardProps) {
  return (
    <article className="group flex flex-col">
      <Link to={`/blog/${slug}`} className="block aspect-[16/10] overflow-hidden bg-soft mb-5">
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      </Link>

      <h3 className="font-display text-2xl font-medium text-obsidian leading-snug mb-2.5 group-hover:text-espresso transition-colors line-clamp-2">
        <Link to={`/blog/${slug}`}>{title}</Link>
      </h3>

      <p className="text-sm text-stone leading-relaxed mb-5 line-clamp-3">
        {excerpt}
      </p>

      <Link
        to={`/blog/${slug}`}
        className="mt-auto inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-obsidian hover:text-espresso transition-colors w-fit"
      >
        Read Article
        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />
      </Link>
    </article>
  );
}

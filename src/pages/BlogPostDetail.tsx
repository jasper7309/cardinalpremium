import { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase, BlogPost } from '../lib/supabase';
import ShareButton from '../components/ShareButton';
import CommentSection from '../components/CommentSection';

export default function BlogPostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBlogPost = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: dbError } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('published', true)
        .maybeSingle();

      if (dbError) throw dbError;
      if (!data) {
        setError('Article not found');
        return;
      }
      setPost(data);
    } catch (err) {
      console.error('Error fetching blog post:', err);
      setError('Failed to load article');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (slug) fetchBlogPost();
  }, [slug, fetchBlogPost]);

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const estimateReadingTime = (content: string | null) => {
    if (!content) return 1;
    return Math.max(1, Math.ceil(content.split(/\s+/).length / 200));
  };

  if (loading) {
    return (
      <div className="pt-32 min-h-screen bg-white px-5">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="h-4 w-24 bg-soft animate-pulse" />
          <div className="h-12 w-3/4 bg-soft animate-pulse" />
          <div className="aspect-[16/9] bg-soft animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="pt-32 pb-24 min-h-screen bg-white px-5">
        <div className="max-w-xl mx-auto text-center space-y-5">
          <p className="label-uppercase text-stone">Journal</p>
          <h1 className="font-display text-4xl font-medium text-obsidian">{error || 'Article not found'}</h1>
          <p className="text-sm text-stone">The article you're looking for may have been moved or removed.</p>
          <div className="pt-3">
            <Link to="/blog" className="btn-primary">
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              Back to Journal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 sm:pt-28 pb-20 lg:pb-28 bg-white min-h-screen">
      <article className="max-w-3xl mx-auto px-5 sm:px-8">
        <div className="py-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-stone hover:text-obsidian transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Back to Journal
          </Link>
        </div>

        <header className="space-y-5 pb-8 border-b border-ivory">
          <p className="label-uppercase text-stone">
            {formatDate(post.created_at)} · {estimateReadingTime(post.content)} min read
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-obsidian leading-[1.08]">
            {post.title}
          </h1>
          <p className="text-base sm:text-lg text-stone leading-relaxed">
            {post.excerpt}
          </p>
          <div className="pt-2">
            <ShareButton url={window.location.href} title={post.title} />
          </div>
        </header>

        <div className="aspect-[16/9] overflow-hidden bg-soft my-10">
          <img
            src={post.image_url}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="text-[15px] sm:text-base text-obsidian/85 leading-[1.85] space-y-5 whitespace-pre-wrap pb-14 border-b border-ivory">
          {post.content}
        </div>

        <div className="pt-14">
          <CommentSection blogPostId={post.id} />
        </div>
      </article>
    </div>
  );
}

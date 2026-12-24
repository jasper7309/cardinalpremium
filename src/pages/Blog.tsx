import { useEffect, useState } from 'react';
import { supabase, BlogPost } from '../lib/supabase';
import BlogCard from '../components/BlogCard';

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBlogPosts();
  }, []);

  const fetchBlogPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: dbError } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });

      if (dbError) throw dbError;
      setPosts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load journal articles.');
      console.error('Error fetching blog posts:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white pt-24 sm:pt-28 pb-20 lg:pb-28">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <header className="py-10 sm:py-14 border-b border-ivory mb-12 lg:mb-16">
          <p className="label-uppercase text-stone mb-3">Journal</p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-medium text-obsidian leading-[1.05]">
              Notes on Fabric &amp; Fit
            </h1>
            <p className="text-sm text-stone max-w-sm leading-relaxed">
              Perspectives on cotton, everyday comfort, and thoughtful menswear essentials.
            </p>
          </div>
        </header>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {[0, 1, 2].map((i) => (
              <div key={i} className="space-y-4">
                <div className="aspect-[16/10] bg-soft animate-pulse" />
                <div className="h-5 w-3/4 bg-soft animate-pulse" />
                <div className="h-4 w-full bg-soft animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="py-20 text-center space-y-4">
            <p className="text-sm text-stone">{error}</p>
            <button type="button" onClick={fetchBlogPosts} className="btn-secondary">
              Try Again
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="py-24 text-center bg-soft/60 px-6">
            <p className="font-display text-2xl text-obsidian">No articles published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
            {posts.map((post) => (
              <BlogCard
                key={post.id}
                title={post.title}
                excerpt={post.excerpt}
                imageUrl={post.image_url}
                slug={post.slug}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

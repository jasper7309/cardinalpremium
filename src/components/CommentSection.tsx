import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface Comment {
  id: string;
  author_name: string;
  comment_text: string;
  created_at: string;
  approved: boolean;
}

interface CommentSectionProps {
  blogPostId: string;
}

export default function CommentSection({ blogPostId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchComments();
  }, [blogPostId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const { data, error: dbError } = await supabase
        .from('blog_comments')
        .select('*')
        .eq('blog_post_id', blogPostId)
        .eq('approved', true)
        .order('created_at', { ascending: false });

      if (dbError) throw dbError;
      setComments(data || []);
    } catch (err) {
      console.error('Error fetching comments:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (!authorName.trim() || !authorEmail.trim() || !commentText.trim()) {
      setError('Please fill in all fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authorEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setSubmitting(true);
      const { error: insertError } = await supabase.from('blog_comments').insert([
        {
          blog_post_id: blogPostId,
          author_name: authorName.trim(),
          author_email: authorEmail.trim(),
          comment_text: commentText.trim(),
          approved: false,
        },
      ]);

      if (insertError) throw insertError;

      setAuthorName('');
      setAuthorEmail('');
      setCommentText('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      console.error('Error submitting comment:', err);
      setError('Failed to submit comment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <section className="space-y-10">
      <div>
        <p className="label-uppercase text-stone mb-2">Discussion</p>
        <h2 className="font-display text-3xl font-medium text-obsidian">
          Comments ({comments.length})
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 bg-soft p-6 sm:p-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="comment-name" className="block text-xs font-medium text-obsidian mb-1.5">
              Name *
            </label>
            <input
              type="text"
              id="comment-name"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="input-editorial bg-white"
              placeholder="Your name"
              disabled={submitting}
            />
          </div>
          <div>
            <label htmlFor="comment-email" className="block text-xs font-medium text-obsidian mb-1.5">
              Email *
            </label>
            <input
              type="email"
              id="comment-email"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              className="input-editorial bg-white"
              placeholder="you@example.com"
              disabled={submitting}
            />
          </div>
        </div>

        <div>
          <label htmlFor="comment-body" className="block text-xs font-medium text-obsidian mb-1.5">
            Comment *
          </label>
          <textarea
            id="comment-body"
            rows={4}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            className="input-editorial bg-white resize-none"
            placeholder="Share your thoughts..."
            disabled={submitting}
          />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-800">{error}</p>
        )}

        {success && (
          <p role="status" className="text-xs text-espresso font-medium">
            Thank you. Your comment has been submitted and is awaiting approval.
          </p>
        )}

        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? 'Submitting...' : 'Submit Comment'}
        </button>
      </form>

      <div>
        {loading ? (
          <div className="space-y-4">
            <div className="h-16 bg-soft animate-pulse" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-sm text-stone py-6">No comments yet. Be the first to share your thoughts.</p>
        ) : (
          <div className="divide-y divide-ivory border-t border-ivory">
            {comments.map((comment) => (
              <div key={comment.id} className="py-6 space-y-2">
                <div className="flex items-baseline gap-3">
                  <p className="text-sm font-medium text-obsidian">{comment.author_name}</p>
                  <p className="text-xs text-stone">{formatDate(comment.created_at)}</p>
                </div>
                <p className="text-sm text-obsidian/80 leading-relaxed whitespace-pre-wrap">
                  {comment.comment_text}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

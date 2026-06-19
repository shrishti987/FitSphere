import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Trash2, Send } from 'lucide-react';
import PropTypes from 'prop-types';
import useAuth from '../../hooks/useAuth';
import useCommunity from '../../hooks/useCommunity';
import Avatar from '../ui/Avatar';
import Spinner from '../ui/Spinner';

function formatRelativeTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function CommentList({ postId, postAuthorId }) {
  const { user } = useAuth();
  const {
    getCommentsForPost,
    isLoadingCommentsForPost,
    loadComments,
    addComment,
    deleteComment,
    toggleCommentLike,
  } = useCommunity();

  const [draft, setDraft] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const comments = getCommentsForPost(postId);
  const isLoading = isLoadingCommentsForPost(postId);

  useEffect(() => {
    loadComments(postId);
    // Intentionally runs once per postId — loadComments is stable across
    // re-renders but we only want the initial fetch here, not on every
    // identity change of the callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  const canDelete = (comment) =>
    user && (comment.authorId === user.id || postAuthorId === user.id);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addComment(postId, trimmed);
      setDraft('');
    } catch (submitError) {
      // Error already surfaced via toast in useCommunity.
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 border-t border-[var(--color-border)] pt-4">
      {isLoading && (
        <div className="flex justify-center py-2">
          <Spinner size="sm" />
        </div>
      )}

      {!isLoading && comments.length === 0 && (
        <p className="text-sm text-[var(--color-text-muted)]">
          No comments yet. Be the first to respond.
        </p>
      )}

      <AnimatePresence initial={false}>
        {comments.map((comment) => (
          <motion.div
            key={comment.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex gap-3"
          >
            <Avatar src={comment.author?.avatarUrl} name={comment.author?.name} size="sm" />

            <div className="flex-1">
              <div className="rounded-xl bg-[var(--color-surface)] px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-[var(--color-text)]">
                    {comment.author?.name}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    {formatRelativeTime(comment.createdAt)}
                  </span>
                </div>
                <p className="mt-0.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {comment.content}
                </p>
              </div>

              <div className="mt-1 flex items-center gap-4 px-1">
                <button
                  type="button"
                  onClick={() => toggleCommentLike(postId, comment.id)}
                  className={[
                    'flex items-center gap-1 text-xs transition-colors duration-150',
                    comment.isLikedByMe
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]',
                  ].join(' ')}
                >
                  <Heart size={13} fill={comment.isLikedByMe ? 'currentColor' : 'none'} />
                  {comment.likeCount > 0 && comment.likeCount}
                </button>

                {canDelete(comment) && (
                  <button
                    type="button"
                    onClick={() => deleteComment(postId, comment.id)}
                    className="flex items-center gap-1 text-xs text-[var(--color-text-muted)] transition-colors duration-150 hover:text-[var(--color-danger)]"
                  >
                    <Trash2 size={13} />
                    Delete
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Avatar src={user?.avatarUrl} name={user?.name} size="sm" />
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Write a comment…"
          className="flex-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:border-[var(--color-primary)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isSubmitting}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Post comment"
        >
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}

CommentList.propTypes = {
  postId: PropTypes.string.isRequired,
  postAuthorId: PropTypes.string.isRequired,
};

export default CommentList;
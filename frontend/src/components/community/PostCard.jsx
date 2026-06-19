import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MessageCircle, Trash2, MoreHorizontal } from 'lucide-react';
import PropTypes from 'prop-types';
import useAuth from '../../hooks/useAuth';
import useCommunity from '../../hooks/useCommunity';
import Avatar from '../ui/Avatar';
import CommentList from './CommentList';

function formatRelativeTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

const cardVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
};

function PostCard({ post }) {
  const { user } = useAuth();
  const { togglePostLike, deletePost } = useCommunity();

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isOwnPost = user && post.authorId === user.id;

  const handleDelete = async () => {
    setIsMenuOpen(false);
    setIsDeleting(true);
    try {
      await deletePost(post.id);
    } catch (deleteError) {
      setIsDeleting(false);
    }
  };

  return (
    <motion.article
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.18 } }}
      className="surface-card flex flex-col gap-4 p-5 sm:p-6"
      style={{ opacity: isDeleting ? 0.5 : 1 }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar src={post.author?.avatarUrl} name={post.author?.name} size="md" />
          <div>
            <p className="text-sm font-semibold text-[var(--color-text)]">{post.author?.name}</p>
            <p className="text-xs text-[var(--color-text-muted)]">
              {formatRelativeTime(post.createdAt)}
            </p>
          </div>
        </div>

        {isOwnPost && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsMenuOpen((open) => !open)}
              className="rounded-lg p-1.5 text-[var(--color-text-muted)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
              aria-label="Post options"
            >
              <MoreHorizontal size={18} />
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 z-[var(--z-dropdown)] mt-1 w-36 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg"
                >
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--color-danger-soft)]"
                  >
                    <Trash2 size={14} />
                    Delete post
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {post.content && (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--color-text-secondary)]">
          {post.content}
        </p>
      )}

      {post.imageUrl && (
        <div className="overflow-hidden rounded-xl border border-[var(--color-border)]">
          <img
            src={post.imageUrl}
            alt=""
            className="max-h-[480px] w-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="flex items-center gap-5 border-t border-[var(--color-border)] pt-3">
        <button
          type="button"
          onClick={() => togglePostLike(post.id)}
          className={[
            'flex items-center gap-1.5 text-sm transition-colors duration-150',
            post.isLikedByMe
              ? 'text-[var(--color-primary)]'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]',
          ].join(' ')}
        >
          <motion.span whileTap={{ scale: 1.3 }} transition={{ duration: 0.15 }}>
            <Heart size={17} fill={post.isLikedByMe ? 'currentColor' : 'none'} />
          </motion.span>
          {post.likeCount > 0 ? post.likeCount : 'Like'}
        </button>

        <button
          type="button"
          onClick={() => setIsCommentsOpen((open) => !open)}
          className={[
            'flex items-center gap-1.5 text-sm transition-colors duration-150',
            isCommentsOpen
              ? 'text-[var(--color-text)]'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]',
          ].join(' ')}
        >
          <MessageCircle size={17} />
          {post.commentCount > 0 ? post.commentCount : 'Comment'}
        </button>
      </div>

      <AnimatePresence>
        {isCommentsOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <CommentList postId={post.id} postAuthorId={post.authorId} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

PostCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    authorId: PropTypes.string.isRequired,
    author: PropTypes.shape({
      name: PropTypes.string,
      avatarUrl: PropTypes.string,
    }),
    content: PropTypes.string,
    imageUrl: PropTypes.string,
    createdAt: PropTypes.string.isRequired,
    likeCount: PropTypes.number.isRequired,
    commentCount: PropTypes.number.isRequired,
    isLikedByMe: PropTypes.bool.isRequired,
  }).isRequired,
};

export default PostCard;
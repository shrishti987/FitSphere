import { useCallback, useMemo, useRef, useState } from 'react';
import communityService from '../services/community.service';
import { useToastContext } from '../context/ToastContext';

/**
 * useCommunity
 *
 * Manages the community feed and its interactions:
 *  - cursor-based infinite-scroll loading of posts
 *  - creating / deleting posts
 *  - optimistic like/unlike toggling on posts and comments
 *  - per-post comment threads (load, add, delete)
 *
 * Comment threads are keyed by postId in a map so multiple post cards can
 * have their comments loaded independently without colliding.
 */
export function useCommunity() {
  const { error: showErrorToast } = useToastContext();

  const [posts, setPosts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  const [isLoadingFeed, setIsLoadingFeed] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [feedError, setFeedError] = useState(null);

  const [commentsByPostId, setCommentsByPostId] = useState({});
  const [commentLoadingByPostId, setCommentLoadingByPostId] = useState({});

  const hasInitialFetchRef = useRef(false);

  const fetchFeed = useCallback(async () => {
    setIsLoadingFeed(true);
    setFeedError(null);
    try {
      const { posts: fetchedPosts, nextCursor: cursor, hasMore: more } =
        await communityService.getPosts({ cursor: null });
      setPosts(fetchedPosts);
      setNextCursor(cursor);
      setHasMore(Boolean(more));
    } catch (fetchError) {
      const message = fetchError?.message || 'Unable to load the community feed.';
      setFeedError(message);
      showErrorToast(message);
    } finally {
      setIsLoadingFeed(false);
    }
  }, [showErrorToast]);

  const loadMorePosts = useCallback(async () => {
    if (isLoadingMore || !hasMore || !nextCursor) return;

    setIsLoadingMore(true);
    try {
      const { posts: fetchedPosts, nextCursor: cursor, hasMore: more } =
        await communityService.getPosts({ cursor: nextCursor });
      setPosts((currentPosts) => {
        const existingIds = new Set(currentPosts.map((post) => post.id));
        const newPosts = fetchedPosts.filter((post) => !existingIds.has(post.id));
        return [...currentPosts, ...newPosts];
      });
      setNextCursor(cursor);
      setHasMore(Boolean(more));
    } catch (loadMoreError) {
      const message = loadMoreError?.message || 'Unable to load more posts.';
      showErrorToast(message);
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, nextCursor, showErrorToast]);

  const ensureFeedLoaded = useCallback(() => {
    if (hasInitialFetchRef.current) return;
    hasInitialFetchRef.current = true;
    fetchFeed();
  }, [fetchFeed]);

  const refreshFeed = useCallback(async () => {
    hasInitialFetchRef.current = true;
    await fetchFeed();
  }, [fetchFeed]);

  const createPost = useCallback(
    async (payload) => {
      setIsCreatingPost(true);
      try {
        const { post } = await communityService.createPost(payload);
        setPosts((currentPosts) => [post, ...currentPosts]);
        return post;
      } catch (createError) {
        const message = createError?.message || 'Unable to publish your post.';
        showErrorToast(message);
        throw createError;
      } finally {
        setIsCreatingPost(false);
      }
    },
    [showErrorToast]
  );

  const deletePost = useCallback(
    async (postId) => {
      const previousPosts = posts;
      setPosts((currentPosts) => currentPosts.filter((post) => post.id !== postId));
      try {
        await communityService.deletePost(postId);
      } catch (deleteError) {
        setPosts(previousPosts);
        const message = deleteError?.message || 'Unable to delete this post.';
        showErrorToast(message);
        throw deleteError;
      }
    },
    [posts, showErrorToast]
  );

  const togglePostLike = useCallback(
    async (postId) => {
      let previousPosts;
      setPosts((currentPosts) => {
        previousPosts = currentPosts;
        return currentPosts.map((post) => {
          if (post.id !== postId) return post;
          const nextLiked = !post.isLikedByMe;
          return {
            ...post,
            isLikedByMe: nextLiked,
            likeCount: nextLiked ? post.likeCount + 1 : Math.max(0, post.likeCount - 1),
          };
        });
      });

      try {
        const { likeCount, isLikedByMe } = await communityService.togglePostLike(postId);
        setPosts((currentPosts) =>
          currentPosts.map((post) =>
            post.id === postId ? { ...post, likeCount, isLikedByMe } : post
          )
        );
      } catch (likeError) {
        setPosts(previousPosts);
        const message = likeError?.message || 'Unable to update your like.';
        showErrorToast(message);
      }
    },
    [showErrorToast]
  );

  const loadComments = useCallback(
    async (postId) => {
      setCommentLoadingByPostId((current) => ({ ...current, [postId]: true }));
      try {
        const { comments } = await communityService.getComments(postId);
        setCommentsByPostId((current) => ({ ...current, [postId]: comments }));
      } catch (loadCommentsError) {
        const message = loadCommentsError?.message || 'Unable to load comments.';
        showErrorToast(message);
      } finally {
        setCommentLoadingByPostId((current) => ({ ...current, [postId]: false }));
      }
    },
    [showErrorToast]
  );

  const addComment = useCallback(
    async (postId, content) => {
      const trimmedContent = typeof content === 'string' ? content.trim() : '';
      if (!trimmedContent) return null;

      try {
        const { comment } = await communityService.addComment(postId, trimmedContent);
        setCommentsByPostId((current) => ({
          ...current,
          [postId]: [...(current[postId] || []), comment],
        }));
        setPosts((currentPosts) =>
          currentPosts.map((post) =>
            post.id === postId ? { ...post, commentCount: post.commentCount + 1 } : post
          )
        );
        return comment;
      } catch (addCommentError) {
        const message = addCommentError?.message || 'Unable to post your comment.';
        showErrorToast(message);
        throw addCommentError;
      }
    },
    [showErrorToast]
  );

  const deleteComment = useCallback(
    async (postId, commentId) => {
      const previousComments = commentsByPostId[postId] || [];
      setCommentsByPostId((current) => ({
        ...current,
        [postId]: previousComments.filter((comment) => comment.id !== commentId),
      }));
      try {
        await communityService.deleteComment(commentId);
        setPosts((currentPosts) =>
          currentPosts.map((post) =>
            post.id === postId
              ? { ...post, commentCount: Math.max(0, post.commentCount - 1) }
              : post
          )
        );
      } catch (deleteCommentError) {
        setCommentsByPostId((current) => ({ ...current, [postId]: previousComments }));
        const message = deleteCommentError?.message || 'Unable to delete this comment.';
        showErrorToast(message);
        throw deleteCommentError;
      }
    },
    [commentsByPostId, showErrorToast]
  );

  const toggleCommentLike = useCallback(
    async (postId, commentId) => {
      const previousComments = commentsByPostId[postId] || [];
      setCommentsByPostId((current) => ({
        ...current,
        [postId]: previousComments.map((comment) => {
          if (comment.id !== commentId) return comment;
          const nextLiked = !comment.isLikedByMe;
          return {
            ...comment,
            isLikedByMe: nextLiked,
            likeCount: nextLiked ? comment.likeCount + 1 : Math.max(0, comment.likeCount - 1),
          };
        }),
      }));

      try {
        const { likeCount, isLikedByMe } = await communityService.toggleCommentLike(commentId);
        setCommentsByPostId((current) => ({
          ...current,
          [postId]: (current[postId] || []).map((comment) =>
            comment.id === commentId ? { ...comment, likeCount, isLikedByMe } : comment
          ),
        }));
      } catch (likeCommentError) {
        setCommentsByPostId((current) => ({ ...current, [postId]: previousComments }));
        const message = likeCommentError?.message || 'Unable to update your like.';
        showErrorToast(message);
      }
    },
    [commentsByPostId, showErrorToast]
  );

  const getCommentsForPost = useCallback(
    (postId) => commentsByPostId[postId] || [],
    [commentsByPostId]
  );

  const isLoadingCommentsForPost = useCallback(
    (postId) => Boolean(commentLoadingByPostId[postId]),
    [commentLoadingByPostId]
  );

  return useMemo(
    () => ({
      posts,
      hasMore,
      isLoadingFeed,
      isLoadingMore,
      isCreatingPost,
      feedError,
      ensureFeedLoaded,
      refreshFeed,
      loadMorePosts,
      createPost,
      deletePost,
      togglePostLike,
      loadComments,
      addComment,
      deleteComment,
      toggleCommentLike,
      getCommentsForPost,
      isLoadingCommentsForPost,
    }),
    [
      posts,
      hasMore,
      isLoadingFeed,
      isLoadingMore,
      isCreatingPost,
      feedError,
      ensureFeedLoaded,
      refreshFeed,
      loadMorePosts,
      createPost,
      deletePost,
      togglePostLike,
      loadComments,
      addComment,
      deleteComment,
      toggleCommentLike,
      getCommentsForPost,
      isLoadingCommentsForPost,
    ]
  );
}

export default useCommunity;
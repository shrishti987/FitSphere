import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Image as ImageIcon, X, Loader2 } from 'lucide-react';
import PropTypes from 'prop-types';
import useAuth from '../../hooks/useAuth';
import useCommunity from '../../hooks/useCommunity';
import communityService from '../../services/community.service';
import Avatar from '../ui/Avatar';

const MAX_CONTENT_LENGTH = 1000;
const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function PostForm({ onPostCreated }) {
  const { user } = useAuth();
  const { createPost, isCreatingPost } = useCommunity();

  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [formError, setFormError] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setFormError('Please choose a JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setFormError('Image must be smaller than 8MB.');
      return;
    }

    setFormError(null);
    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedContent = content.trim();

    if (!trimmedContent && !imageFile) {
      setFormError('Write something or attach an image before posting.');
      return;
    }

    setFormError(null);

    try {
      let imageUrl = null;

      if (imageFile) {
        setIsUploadingImage(true);
        const { url } = await communityService.uploadPostImage(imageFile);
        imageUrl = url;
        setIsUploadingImage(false);
      }

      await createPost({ content: trimmedContent, imageUrl });

      setContent('');
      handleRemoveImage();
      onPostCreated?.();
    } catch (submitError) {
      setIsUploadingImage(false);
      const message =
        submitError?.response?.data?.message ||
        submitError?.message ||
        'Unable to publish your post. Please try again.';
      setFormError(message);
    }
  };

  const isSubmitting = isCreatingPost || isUploadingImage;
  const remainingChars = MAX_CONTENT_LENGTH - content.length;

  return (
    <form
      onSubmit={handleSubmit}
      className="surface-card flex flex-col gap-3 p-5 sm:p-6"
    >
      <div className="flex gap-3">
        <Avatar src={user?.avatarUrl} name={user?.name} size="md" />
        <textarea
          value={content}
          onChange={(event) => setContent(event.target.value.slice(0, MAX_CONTENT_LENGTH))}
          placeholder="Share a win, ask a question, or post your progress…"
          rows={3}
          className="flex-1 resize-none bg-transparent text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
        />
      </div>

      {imagePreviewUrl && (
        <div className="relative ml-[52px] overflow-hidden rounded-xl border border-[var(--color-border)]">
          <img src={imagePreviewUrl} alt="" className="max-h-72 w-full object-cover" />
          <button
            type="button"
            onClick={handleRemoveImage}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white transition-colors duration-150 hover:bg-black/80"
            aria-label="Remove image"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {formError && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="ml-[52px] text-xs text-[var(--color-danger)]"
        >
          {formError}
        </motion.p>
      )}

      <div className="ml-[52px] flex items-center justify-between border-t border-[var(--color-border)] pt-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-[var(--color-text-secondary)] transition-colors duration-150 hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImageIcon size={16} />
            Photo
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(',')}
            onChange={handleFileSelect}
            className="hidden"
          />
          {content.length > 0 && (
            <span
              className={[
                'text-xs',
                remainingChars < 50 ? 'text-[var(--color-warning)]' : 'text-[var(--color-text-muted)]',
              ].join(' ')}
            >
              {remainingChars}
            </span>
          )}
        </div>

        <motion.button
          type="submit"
          disabled={isSubmitting || (!content.trim() && !imageFile)}
          whileHover={!isSubmitting ? { scale: 1.02 } : {}}
          whileTap={!isSubmitting ? { scale: 0.97 } : {}}
          transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
          className="flex items-center gap-2 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && <Loader2 size={14} className="animate-spin" />}
          {isUploadingImage ? 'Uploading…' : isCreatingPost ? 'Posting…' : 'Post'}
        </motion.button>
      </div>
    </form>
  );
}

PostForm.propTypes = {
  onPostCreated: PropTypes.func,
};

PostForm.defaultProps = {
  onPostCreated: undefined,
};

export default PostForm;
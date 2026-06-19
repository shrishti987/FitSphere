import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Send } from 'lucide-react';
import PropTypes from 'prop-types';

const MAX_LENGTH = 2000;

function ChatInput({ onSend, isSending, disabled, placeholder }) {
  const [value, setValue] = useState('');
  const textareaRef = useRef(null);

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, []);

  useEffect(() => {
    resizeTextarea();
  }, [value, resizeTextarea]);

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      const trimmed = value.trim();
      if (!trimmed || isSending || disabled) return;
      onSend(trimmed);
      setValue('');
    },
    [value, isSending, disabled, onSend]
  );

  const handleKeyDown = useCallback(
    (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        handleSubmit(event);
      }
    },
    [handleSubmit]
  );

  const isSendDisabled = !value.trim() || isSending || disabled;

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-end gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-2 transition-colors duration-200 focus-within:border-[var(--color-border-strong)]"
    >
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value.slice(0, MAX_LENGTH))}
        onKeyDown={handleKeyDown}
        disabled={disabled}
        placeholder={placeholder}
        rows={1}
        maxLength={MAX_LENGTH}
        className="max-h-40 flex-1 resize-none bg-transparent px-3 py-2 text-[0.9375rem] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      />

      <motion.button
        type="submit"
        disabled={isSendDisabled}
        whileHover={!isSendDisabled ? { scale: 1.04 } : {}}
        whileTap={!isSendDisabled ? { scale: 0.96 } : {}}
        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
        className={[
          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors duration-200',
          isSendDisabled
            ? 'cursor-not-allowed bg-[var(--color-surface)] text-[var(--color-text-disabled)]'
            : 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)]',
        ].join(' ')}
        aria-label="Send message"
      >
        <Send size={18} strokeWidth={2} />
      </motion.button>
    </form>
  );
}

ChatInput.propTypes = {
  onSend: PropTypes.func.isRequired,
  isSending: PropTypes.bool,
  disabled: PropTypes.bool,
  placeholder: PropTypes.string,
};

ChatInput.defaultProps = {
  isSending: false,
  disabled: false,
  placeholder: 'Ask your coach anything…',
};

export default ChatInput;
import { memo } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import PropTypes from 'prop-types';

const bubbleVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
  },
};

function formatTimestamp(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

/**
 * ChatBubble
 *
 * Renders a single AI Coach conversation message. User messages are
 * solid-orange and right-aligned; assistant messages are dark-card and
 * left-aligned. Assistant content supports a restrained markdown subset
 * (bold, italics, lists, inline code) since coaching responses often
 * include structured plans.
 */
function ChatBubble({ message }) {
  const { role, content, createdAt, isPending } = message;
  const isUser = role === 'user';
  const timestamp = formatTimestamp(createdAt);

  return (
    <motion.div
      className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
      variants={bubbleVariants}
      initial="hidden"
      animate="visible"
    >
      <div
        className={`flex max-w-[78%] flex-col gap-1 sm:max-w-[65%] ${
          isUser ? 'items-end' : 'items-start'
        }`}
      >
        <div
          className={[
            'rounded-2xl px-4 py-2.5 text-[0.9375rem] leading-relaxed shadow-sm transition-opacity duration-200',
            isUser
              ? 'rounded-br-md bg-[var(--color-primary)] text-white'
              : 'rounded-bl-md border border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-text)]',
            isPending ? 'opacity-60' : 'opacity-100',
          ].join(' ')}
        >
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{content}</p>
          ) : (
            <div className="markdown-content break-words [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
              <ReactMarkdown
                allowedElements={['p', 'strong', 'em', 'ul', 'ol', 'li', 'code', 'br']}
                components={{
                  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                  ul: ({ children }) => (
                    <ul className="mb-2 ml-4 list-disc space-y-1 last:mb-0">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="mb-2 ml-4 list-decimal space-y-1 last:mb-0">{children}</ol>
                  ),
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  strong: ({ children }) => (
                    <strong className="font-semibold text-[var(--color-text)]">{children}</strong>
                  ),
                  em: ({ children }) => <em className="italic">{children}</em>,
                  code: ({ children }) => (
                    <code className="rounded-md bg-[var(--color-surface)] px-1.5 py-0.5 font-mono text-[0.85em] text-[var(--color-primary-hover)]">
                      {children}
                    </code>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {timestamp && !isPending && (
          <span className="px-1 text-xs text-[var(--color-text-muted)]">{timestamp}</span>
        )}
        {isPending && (
          <span className="px-1 text-xs text-[var(--color-text-muted)]">Sending…</span>
        )}
      </div>
    </motion.div>
  );
}

ChatBubble.propTypes = {
  message: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    role: PropTypes.oneOf(['user', 'assistant']).isRequired,
    content: PropTypes.string.isRequired,
    createdAt: PropTypes.string,
    isPending: PropTypes.bool,
  }).isRequired,
};

export default memo(ChatBubble);
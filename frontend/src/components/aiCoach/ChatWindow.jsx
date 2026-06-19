import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot } from 'lucide-react';
import PropTypes from 'prop-types';
import ChatBubble from './ChatBubble';
import ChatInput from './ChatInput';
import Spinner from '../ui/Spinner';

function ChatWindow({ messages, isLoadingMessages, isSending, onSendMessage }) {
  const scrollContainerRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isSending]);

  return (
    <div className="flex h-full flex-col">
      <div
        ref={scrollContainerRef}
        className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6"
      >
        {isLoadingMessages && (
          <div className="flex h-full items-center justify-center">
            <Spinner size="md" />
          </div>
        )}

        {!isLoadingMessages && messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-card)]">
              <Bot size={26} className="text-[var(--color-primary)]" />
            </div>
            <div>
              <p className="text-[var(--color-text)]">Your AI coach is ready.</p>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Ask about workouts, nutrition, or recovery.
              </p>
            </div>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} />
          ))}
        </AnimatePresence>

        {isSending && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="flex justify-start"
          >
            <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--color-text-muted)] [animation-delay:-0.2s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--color-text-muted)] [animation-delay:-0.1s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--color-text-muted)]" />
            </div>
          </motion.div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-[var(--color-border)] px-4 py-4 sm:px-6">
        <ChatInput onSend={onSendMessage} isSending={isSending} />
      </div>
    </div>
  );
}

ChatWindow.propTypes = {
  messages: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      role: PropTypes.oneOf(['user', 'assistant']).isRequired,
      content: PropTypes.string.isRequired,
      createdAt: PropTypes.string,
      isPending: PropTypes.bool,
    })
  ).isRequired,
  isLoadingMessages: PropTypes.bool,
  isSending: PropTypes.bool,
  onSendMessage: PropTypes.func.isRequired,
};

ChatWindow.defaultProps = {
  isLoadingMessages: false,
  isSending: false,
};

export default ChatWindow;
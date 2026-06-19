import { motion } from 'framer-motion';
import { CheckCircle2, X, Eye, UserMinus } from 'lucide-react';
import PropTypes from 'prop-types';
import Avatar from '../ui/Avatar';

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
};

function ClientCard({ relation, status, onApprove, onReject, onViewData, onEnd }) {
  const client = relation.client || relation.member || {};
  const isPending = status === 'pending';
  const isActive = status === 'active';

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.18 } }}
      className="surface-card flex items-center gap-4 p-4 sm:p-5"
    >
      <Avatar src={client.avatarUrl} name={client.name} size="md" />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[var(--color-text)]">
          {client.name || 'Unknown client'}
        </p>
        <p className="truncate text-xs text-[var(--color-text-muted)]">{client.email}</p>
        {isPending && (
          <span className="mt-1 inline-block rounded-full bg-[var(--color-warning-soft)] px-2 py-0.5 text-xs font-medium text-[var(--color-warning)]">
            Pending approval
          </span>
        )}
        {isActive && relation.startedAt && (
          <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
            Since {new Date(relation.startedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {isPending && (
          <>
            <motion.button
              type="button"
              onClick={() => onApprove(relation.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--color-success-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-success)] transition-colors duration-150 hover:bg-[var(--color-success)]/20"
              aria-label="Approve request"
            >
              <CheckCircle2 size={14} />
              Approve
            </motion.button>
            <motion.button
              type="button"
              onClick={() => onReject(relation.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5 rounded-lg bg-[var(--color-danger-soft)] px-3 py-1.5 text-xs font-semibold text-[var(--color-danger)] transition-colors duration-150 hover:bg-[var(--color-danger)]/20"
              aria-label="Reject request"
            >
              <X size={14} />
              Decline
            </motion.button>
          </>
        )}

        {isActive && (
          <>
            <motion.button
              type="button"
              onClick={() => onViewData(client.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="flex items-center gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-colors duration-150 hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]"
              aria-label="View client data"
            >
              <Eye size={14} />
              View data
            </motion.button>
            <motion.button
              type="button"
              onClick={() => onEnd(relation.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-muted)] transition-colors duration-150 hover:border-[var(--color-danger)]/50 hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)]"
              aria-label="End relationship"
            >
              <UserMinus size={14} />
            </motion.button>
          </>
        )}
      </div>
    </motion.div>
  );
}

ClientCard.propTypes = {
  relation: PropTypes.shape({
    id: PropTypes.string.isRequired,
    startedAt: PropTypes.string,
    client: PropTypes.shape({
      id: PropTypes.string,
      name: PropTypes.string,
      email: PropTypes.string,
      avatarUrl: PropTypes.string,
    }),
    member: PropTypes.shape({
      id: PropTypes.string,
      name: PropTypes.string,
      email: PropTypes.string,
      avatarUrl: PropTypes.string,
    }),
  }).isRequired,
  status: PropTypes.oneOf(['pending', 'active']).isRequired,
  onApprove: PropTypes.func,
  onReject: PropTypes.func,
  onViewData: PropTypes.func,
  onEnd: PropTypes.func,
};

ClientCard.defaultProps = {
  onApprove: undefined,
  onReject: undefined,
  onViewData: undefined,
  onEnd: undefined,
};

export default ClientCard;
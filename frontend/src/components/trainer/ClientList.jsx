import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Users } from 'lucide-react';
import PropTypes from 'prop-types';
import ClientCard from './ClientCard';
import Spinner from '../ui/Spinner';
import EmptyState from '../ui/EmptyState';

const TABS = [
  { key: 'active', label: 'Active' },
  { key: 'pending', label: 'Pending' },
];

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

function ClientList({
  activeClients,
  pendingClients,
  isLoading,
  onApprove,
  onReject,
  onViewData,
  onEnd,
}) {
  const [activeTab, setActiveTab] = useState('active');

  const isPendingTab = activeTab === 'pending';
  const currentList = isPendingTab ? pendingClients : activeClients;
  const hasItems = currentList.length > 0;

  return (
    <div className="surface-card flex flex-col">
      <div className="flex items-center gap-1 border-b border-[var(--color-border)] px-4 pt-4 sm:px-6">
        {TABS.map((tab) => {
          const isActive = tab.key === activeTab;
          const count = tab.key === 'active' ? activeClients.length : pendingClients.length;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={[
                'relative flex items-center gap-2 px-4 pb-3 text-sm font-medium transition-colors duration-150',
                isActive
                  ? 'text-[var(--color-text)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]',
              ].join(' ')}
            >
              {tab.label}
              {count > 0 && (
                <span
                  className={[
                    'rounded-full px-1.5 py-0.5 text-xs font-semibold',
                    isActive
                      ? 'bg-[var(--color-primary)] text-white'
                      : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)]',
                  ].join(' ')}
                >
                  {count}
                </span>
              )}
              {isActive && (
                <motion.span
                  layoutId="client-list-tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full bg-[var(--color-primary)]"
                  transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 p-4 sm:p-6">
        {isLoading && (
          <div className="flex justify-center py-10">
            <Spinner size="md" />
          </div>
        )}

        {!isLoading && !hasItems && (
          <EmptyState
            icon={Users}
            title={isPendingTab ? 'No pending requests' : 'No active clients'}
            message={
              isPendingTab
                ? 'New client requests will appear here.'
                : 'Approve a pending request to get started.'
            }
          />
        )}

        {!isLoading && hasItems && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={listVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-3"
            >
              {currentList.map((relation) => (
                <ClientCard
                  key={relation.id}
                  relation={relation}
                  status={activeTab}
                  onApprove={onApprove}
                  onReject={onReject}
                  onViewData={onViewData}
                  onEnd={onEnd}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}

ClientList.propTypes = {
  activeClients: PropTypes.array.isRequired,
  pendingClients: PropTypes.array.isRequired,
  isLoading: PropTypes.bool,
  onApprove: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
  onViewData: PropTypes.func.isRequired,
  onEnd: PropTypes.func.isRequired,
};

ClientList.defaultProps = {
  isLoading: false,
};

export default ClientList;
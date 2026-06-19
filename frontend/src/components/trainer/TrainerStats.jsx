import { motion } from 'framer-motion';
import { Users, Clock, TrendingUp } from 'lucide-react';
import PropTypes from 'prop-types';
import StatCounter from '../ui/StatCounter';

const gridVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } },
};

const STATS = [
  {
    key: 'activeClientCount',
    label: 'Active clients',
    icon: Users,
    accent: true,
  },
  {
    key: 'pendingRequestCount',
    label: 'Pending requests',
    icon: Clock,
    accent: false,
  },
  {
    key: 'totalClientsManaged',
    label: 'Total managed',
    icon: TrendingUp,
    accent: false,
  },
];

function TrainerStats({ activeClientCount, pendingRequestCount, totalClientsManaged, isLoading }) {
  const values = { activeClientCount, pendingRequestCount, totalClientsManaged };

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-4">
        {STATS.map((stat) => (
          <div key={stat.key} className="skeleton h-24 rounded-2xl" />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={gridVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-3 gap-4"
    >
      {STATS.map((stat) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.key}
            variants={cardVariants}
            whileHover={{ y: -2 }}
            transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
            className="surface-card flex flex-col gap-3 p-4 sm:p-5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-[var(--color-text-secondary)] sm:text-sm">
                {stat.label}
              </span>
              <div
                className={[
                  'flex h-8 w-8 items-center justify-center rounded-lg',
                  stat.accent ? 'bg-[var(--color-primary-soft)]' : 'bg-[var(--color-surface)]',
                ].join(' ')}
              >
                <Icon
                  size={15}
                  className={
                    stat.accent ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'
                  }
                />
              </div>
            </div>
            <StatCounter
              value={values[stat.key]}
              className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl"
            />
          </motion.div>
        );
      })}
    </motion.div>
  );
}

TrainerStats.propTypes = {
  activeClientCount: PropTypes.number.isRequired,
  pendingRequestCount: PropTypes.number.isRequired,
  totalClientsManaged: PropTypes.number.isRequired,
  isLoading: PropTypes.bool,
};

TrainerStats.defaultProps = {
  isLoading: false,
};

export default TrainerStats;
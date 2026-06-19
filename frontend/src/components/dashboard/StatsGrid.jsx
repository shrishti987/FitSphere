import { motion } from 'framer-motion';
import { Dumbbell, Scale, Target, Flame } from 'lucide-react';
import PropTypes from 'prop-types';
import StatCounter from '../ui/StatCounter';

const gridVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
};

function StatCard({ icon: Icon, label, value, suffix, decimals, accent }) {
  return (
    <motion.div
      variants={cardVariants}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.4, 0, 0.2, 1] }}
      className="surface-card flex flex-col gap-3 p-5"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-[var(--color-text-secondary)]">{label}</span>
        <div
          className="flex h-9 w-9 items-center justify-center rounded-lg"
          style={{ backgroundColor: accent ? 'var(--color-primary-soft)' : 'var(--color-surface)' }}
        >
          <Icon
            size={17}
            className={accent ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}
          />
        </div>
      </div>

      <div className="flex items-baseline gap-1">
        <StatCounter
          value={value}
          decimals={decimals}
          className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl"
        />
        {suffix && <span className="text-sm text-[var(--color-text-secondary)]">{suffix}</span>}
      </div>
    </motion.div>
  );
}

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.number.isRequired,
  suffix: PropTypes.string,
  decimals: PropTypes.number,
  accent: PropTypes.bool,
};

StatCard.defaultProps = {
  suffix: '',
  decimals: 0,
  accent: false,
};

function StatsGrid({ workoutsThisWeek, currentWeight, activeGoalsCount, caloriesToday }) {
  return (
    <motion.div
      variants={gridVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-2 gap-4 sm:grid-cols-4"
    >
      <StatCard
        icon={Dumbbell}
        label="Workouts this week"
        value={workoutsThisWeek}
        accent
      />
      <StatCard
        icon={Scale}
        label="Current weight"
        value={currentWeight ?? 0}
        suffix={currentWeight !== null ? 'kg' : '—'}
        decimals={1}
      />
      <StatCard
        icon={Target}
        label="Active goals"
        value={activeGoalsCount}
      />
      <StatCard
        icon={Flame}
        label="Calories today"
        value={caloriesToday}
        accent
      />
    </motion.div>
  );
}

StatsGrid.propTypes = {
  workoutsThisWeek: PropTypes.number.isRequired,
  currentWeight: PropTypes.number,
  activeGoalsCount: PropTypes.number.isRequired,
  caloriesToday: PropTypes.number.isRequired,
};

StatsGrid.defaultProps = {
  currentWeight: null,
};

export default StatsGrid;
import { Outlet, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Dumbbell, TrendingUp, Users } from 'lucide-react';

const features = [
  { icon: Dumbbell, text: 'Track every workout and rep' },
  { icon: TrendingUp, text: 'Visualize your progress over time' },
  { icon: Users, text: 'Connect with trainers and the community' },
];

const panelVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } },
};

function AuthLayout() {
  return (
    <div className="flex min-h-screen w-full bg-[var(--color-bg)]">
      <div className="hidden w-1/2 flex-col justify-between overflow-hidden border-r border-[var(--color-border)] bg-[var(--color-surface)] p-12 lg:flex">
        <motion.div variants={panelVariants} initial="hidden" animate="visible" className="flex flex-col gap-12">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)]">
              <Dumbbell size={18} className="text-white" />
            </div>
            <span className="text-lg font-bold text-[var(--color-text)]">FitSphere</span>
          </Link>

          <div>
            <motion.h2
              variants={itemVariants}
              className="text-3xl font-bold leading-tight text-[var(--color-text)] sm:text-4xl"
            >
              Train smarter.
              <br />
              Track everything.
            </motion.h2>
            <motion.p variants={itemVariants} className="mt-4 max-w-md text-[var(--color-text-secondary)]">
              FitSphere brings your workouts, nutrition, and progress into one place — built for
              people serious about their fitness.
            </motion.p>
          </div>

          <div className="flex flex-col gap-4">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <motion.div key={feature.text} variants={itemVariants} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-card)]">
                    <Icon size={16} className="text-[var(--color-primary)]" />
                  </div>
                  <span className="text-sm text-[var(--color-text-secondary)]">{feature.text}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        <p className="text-xs text-[var(--color-text-muted)]">
          © {new Date().getFullYear()} FitSphere. All rights reserved.
        </p>
      </div>

      <div className="flex w-full flex-col items-center justify-center px-6 py-12 lg:w-1/2">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)]">
            <Dumbbell size={18} className="text-white" />
          </div>
          <span className="text-lg font-bold text-[var(--color-text)]">FitSphere</span>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          <Outlet />
        </motion.div>
      </div>
    </div>
  );
}

export default AuthLayout;
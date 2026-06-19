import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

const pageVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

/**
 * PageTransition
 *
 * Wraps a single route's content with a consistent, subtle fade-and-rise
 * entrance and a quick fade-out exit. Meant to be used as the direct child
 * of an AnimatePresence block in a layout component (e.g. DashboardLayout),
 * keyed on the route path so AnimatePresence can detect the swap.
 *
 * Usage:
 *   <AnimatePresence mode="wait">
 *     <PageTransition key={location.pathname}>
 *       <Outlet />
 *     </PageTransition>
 *   </AnimatePresence>
 */
function PageTransition({ children, className }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  );
}

PageTransition.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

PageTransition.defaultProps = {
  className: '',
};

export default PageTransition;
export { pageVariants };
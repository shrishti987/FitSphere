import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(fields) {
  const errors = {};
  if (!fields.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(fields.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!fields.password) {
    errors.password = 'Password is required.';
  }

  return errors;
}

function LoginForm() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleChange = (field) => (event) => {
    setFields((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
    if (formError) setFormError(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate(fields);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      await login({ email: fields.email.trim(), password: fields.password });
      navigate('/dashboard');
    } catch (loginError) {
      setFormError(
        loginError?.response?.data?.message ||
          loginError?.message ||
          'Invalid email or password.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">Welcome back</h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Sign in to continue your progress.
        </p>
      </div>

      {formError && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="rounded-lg border border-[var(--color-danger)]/30 bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]"
        >
          {formError}
        </motion.div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-medium text-[var(--color-text)]">
          Email
        </label>
        <div className="relative">
          <Mail
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={fields.email}
            onChange={handleChange('email')}
            placeholder="you@example.com"
            className={[
              'w-full rounded-xl border bg-[var(--color-surface)] px-10 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
              errors.email
                ? 'border-[var(--color-danger)]'
                : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
            ].join(' ')}
          />
        </div>
        {errors.email && <span className="text-xs text-[var(--color-danger)]">{errors.email}</span>}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-sm font-medium text-[var(--color-text)]">
            Password
          </label>
          <Link
            to="/forgot-password"
            className="text-xs text-[var(--color-text-secondary)] transition-colors duration-150 hover:text-[var(--color-primary)]"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={fields.password}
            onChange={handleChange('password')}
            placeholder="••••••••"
            className={[
              'w-full rounded-xl border bg-[var(--color-surface)] px-10 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
              errors.password
                ? 'border-[var(--color-danger)]'
                : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
            ].join(' ')}
          />
          <button
            type="button"
            onClick={() => setShowPassword((show) => !show)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition-colors duration-150 hover:text-[var(--color-text)]"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password && (
          <span className="text-xs text-[var(--color-danger)]">{errors.password}</span>
        )}
      </div>

      <motion.button
        type="submit"
        disabled={isLoading}
        whileHover={!isLoading ? { scale: 1.01 } : {}}
        whileTap={!isLoading ? { scale: 0.98 } : {}}
        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
        className="mt-1 flex items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? 'Signing in…' : 'Sign in'}
      </motion.button>

      <p className="text-center text-sm text-[var(--color-text-secondary)]">
        Don&apos;t have an account?{' '}
        <Link
          to="/register"
          className="font-medium text-[var(--color-primary)] transition-colors duration-150 hover:text-[var(--color-primary-hover)]"
        >
          Create one
        </Link>
      </p>
    </form>
  );
}

export default LoginForm;
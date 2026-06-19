import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Dumbbell } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const ROLE_OPTIONS = [
  {
    value: 'member',
    label: 'Member',
    description: 'Track workouts, nutrition, and progress.',
    icon: User,
  },
  {
    value: 'trainer',
    label: 'Trainer',
    description: 'Coach clients and manage their programs.',
    icon: Dumbbell,
  },
];

function validate(fields) {
  const errors = {};

  if (!fields.name.trim()) {
    errors.name = 'Name is required.';
  }

  if (!fields.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!EMAIL_REGEX.test(fields.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!fields.password) {
    errors.password = 'Password is required.';
  } else if (fields.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (!fields.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (fields.confirmPassword !== fields.password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

function RegisterForm() {
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const [fields, setFields] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'member',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formError, setFormError] = useState(null);

  const handleChange = (field) => (event) => {
    setFields((current) => ({ ...current, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
    if (formError) setFormError(null);
  };

  const handleRoleSelect = (role) => {
    setFields((current) => ({ ...current, role }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validate(fields);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    try {
      await register({
        name: fields.name.trim(),
        email: fields.email.trim(),
        password: fields.password,
        role: fields.role,
      });
      navigate('/dashboard');
    } catch (registerError) {
      setFormError(
        registerError?.response?.data?.message ||
          registerError?.message ||
          'Unable to create your account. Please try again.'
      );
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Start your fitness journey with FitSphere.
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

      <div className="grid grid-cols-2 gap-3">
        {ROLE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = fields.role === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => handleRoleSelect(option.value)}
              className={[
                'flex flex-col items-start gap-2 rounded-xl border px-4 py-3 text-left transition-colors duration-150',
                isSelected
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)]',
              ].join(' ')}
            >
              <Icon
                size={18}
                className={isSelected ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-muted)]'}
              />
              <span
                className={[
                  'text-sm font-semibold',
                  isSelected ? 'text-[var(--color-primary)]' : 'text-[var(--color-text)]',
                ].join(' ')}
              >
                {option.label}
              </span>
              <span className="text-xs leading-snug text-[var(--color-text-secondary)]">
                {option.description}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-medium text-[var(--color-text)]">
          Full name
        </label>
        <div className="relative">
          <User
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          />
          <input
            id="name"
            type="text"
            autoComplete="name"
            value={fields.name}
            onChange={handleChange('name')}
            placeholder="Jordan Smith"
            className={[
              'w-full rounded-xl border bg-[var(--color-surface)] px-10 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
              errors.name
                ? 'border-[var(--color-danger)]'
                : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
            ].join(' ')}
          />
        </div>
        {errors.name && <span className="text-xs text-[var(--color-danger)]">{errors.name}</span>}
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium text-[var(--color-text)]">
            Password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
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

        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-medium text-[var(--color-text)]">
            Confirm password
          </label>
          <div className="relative">
            <Lock
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
            />
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={fields.confirmPassword}
              onChange={handleChange('confirmPassword')}
              placeholder="••••••••"
              className={[
                'w-full rounded-xl border bg-[var(--color-surface)] px-10 py-2.5 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] transition-colors duration-150 focus:outline-none',
                errors.confirmPassword
                  ? 'border-[var(--color-danger)]'
                  : 'border-[var(--color-border)] focus:border-[var(--color-primary)]',
              ].join(' ')}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((show) => !show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] transition-colors duration-150 hover:text-[var(--color-text)]"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword && (
            <span className="text-xs text-[var(--color-danger)]">{errors.confirmPassword}</span>
          )}
        </div>
      </div>

      <motion.button
        type="submit"
        disabled={isLoading}
        whileHover={!isLoading ? { scale: 1.01 } : {}}
        whileTap={!isLoading ? { scale: 0.98 } : {}}
        transition={{ duration: 0.15, ease: [0.4, 0, 0.2, 1] }}
        className="mt-1 flex items-center justify-center rounded-xl bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isLoading ? 'Creating account…' : 'Create account'}
      </motion.button>

      <p className="text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-[var(--color-primary)] transition-colors duration-150 hover:text-[var(--color-primary-hover)]"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}

export default RegisterForm;
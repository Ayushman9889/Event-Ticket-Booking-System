import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../auth/AuthContext';
import { ErrorAlert } from '../components/Alert';
import { Spinner } from '../components/Spinner';
import { errorMessage, fieldErrors } from '../lib/errors';
import { AuthLayout } from './AuthLayout';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);
  const errors = fieldErrors(error);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      const user = await register(form.name, form.email, form.password);
      toast.success(`Welcome to TicketHub, ${user.name}!`);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setPending(false);
    }
  };

  const input = (key: keyof typeof form, label: string, type: string, autoComplete: string, hint?: string) => (
    <div>
      <label htmlFor={key} className="label">{label}</label>
      <input
        id={key}
        type={type}
        autoComplete={autoComplete}
        required
        className="input"
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
      />
      {errors[key] ? (
        <p className="mt-1 text-xs text-danger">{errors[key]}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted">{hint}</p>
      )}
    </div>
  );

  return (
    <AuthLayout title="Create your account" subtitle="It takes less than a minute.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {input('name', 'Full name', 'text', 'name')}
        {input('email', 'Email', 'email', 'email')}
        {input('password', 'Password', 'password', 'new-password', 'At least 8 characters')}
        {error != null && !Object.keys(errors).length && (
          <ErrorAlert>{errorMessage(error)}</ErrorAlert>
        )}
        <button type="submit" className="btn-primary h-12 w-full" disabled={pending}>
          {pending ? <Spinner /> : <ArrowRight className="size-4" />} Create account
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

import { ArrowRight } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../auth/AuthContext';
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
        <p className="mt-1 text-xs text-rose-300">{errors[key]}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>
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
          <p role="alert" className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">
            {errorMessage(error)}
          </p>
        )}
        <button type="submit" className="btn-primary w-full py-3" disabled={pending}>
          {pending ? <Spinner /> : <ArrowRight className="size-4" />} Create account
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-violet-300 hover:text-violet-200">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

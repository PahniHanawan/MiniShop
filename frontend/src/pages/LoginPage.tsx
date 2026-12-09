import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';
import { isSafeInternalRedirect } from '../lib/navigation';
import { hasFieldErrors, validateLoginForm, type FieldErrors } from '../lib/validation';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validationErrors = validateLoginForm(email, password);
    setFieldErrors(validationErrors);
    if (hasFieldErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Anda telah login sebagai ${user.name}.`, 'success');
      if (isSafeInternalRedirect(redirectParam)) {
        navigate(redirectParam, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin/products', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) setFieldErrors(err.errors);
        setError(err.errors?.email?.[0] ?? err.message);
      } else {
        setError('Gagal terhubung ke server.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AppHeader />

      <main id="main-content" className="container page-main">
        <div className="surface-card" style={{ maxWidth: 420, margin: '24px auto 0' }}>
          <h1 className="type-display" style={{ marginBottom: 6 }}>
            Masuk ke MiniShop
          </h1>
          <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)' }}>
            Gunakan akun pembeli atau admin untuk melanjutkan.
          </p>

          {error && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label className="field-label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                className={`input ${fieldErrors.email ? 'input-error' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'err-login-email' : undefined}
              />
              {fieldErrors.email && (
                <span id="err-login-email" className="field-error">
                  {fieldErrors.email[0]}
                </span>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="login-password">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                className={`input ${fieldErrors.password ? 'input-error' : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'err-login-password' : undefined}
              />
              {fieldErrors.password && (
                <span id="err-login-password" className="field-error">
                  {fieldErrors.password[0]}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={isSubmitting}>
              {isSubmitting ? 'Memproses...' : 'Masuk'}
            </button>
          </form>

          <p style={{ margin: '18px 0 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Belum punya akun?{' '}
            <Link
              to={redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register'}
              style={{ color: 'var(--accent-primary)', fontWeight: 600 }}
            >
              Daftar di sini
            </Link>
          </p>

          {import.meta.env.DEV && (
            <div
              style={{
                marginTop: 20,
                padding: 12,
                backgroundColor: 'var(--bg-canvas)',
                border: '1px solid var(--border-subtle)',
                borderRadius: 8,
                fontSize: 12,
                color: 'var(--text-secondary)',
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                Akun Demo (Dev Only):
              </div>
              <div>Admin: admin@minishop.test / password</div>
              <div>Pembeli: rina@minishop.test / password</div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

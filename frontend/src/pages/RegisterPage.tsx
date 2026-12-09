import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { ApiError } from '../lib/api';
import { isSafeInternalRedirect } from '../lib/navigation';
import { hasFieldErrors, validateRegisterForm, type FieldErrors } from '../lib/validation';

export function RegisterPage() {
  const { register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectParam = searchParams.get('redirect');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);

    const validationErrors = validateRegisterForm(name, email, password, passwordConfirmation);
    setFieldErrors(validationErrors);
    if (hasFieldErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await register(name, email, password, passwordConfirmation);
      showToast(`Akun berhasil dibuat. Selamat datang, ${user.name}!`, 'success');
      if (isSafeInternalRedirect(redirectParam)) {
        navigate(redirectParam, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.errors) setFieldErrors(err.errors);
        setGeneralError(err.message);
      } else {
        setGeneralError('Gagal mendaftar. Periksa koneksi Anda.');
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
            Daftar Akun
          </h1>
          <p style={{ margin: '0 0 20px', color: 'var(--text-secondary)' }}>
            Buat akun pembeli untuk menyelesaikan pesanan Anda.
          </p>

          {generalError && (
            <div className="alert alert-error" role="alert" style={{ marginBottom: 16 }}>
              <span>{generalError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="field">
              <label className="field-label" htmlFor="reg-name">
                Nama Lengkap
              </label>
              <input
                id="reg-name"
                type="text"
                className={`input ${fieldErrors.name ? 'input-error' : ''}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'err-reg-name' : undefined}
              />
              {fieldErrors.name && (
                <span id="err-reg-name" className="field-error">
                  {fieldErrors.name[0]}
                </span>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                className={`input ${fieldErrors.email ? 'input-error' : ''}`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'err-reg-email' : undefined}
              />
              {fieldErrors.email && (
                <span id="err-reg-email" className="field-error">
                  {fieldErrors.email[0]}
                </span>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reg-password">
                Password (min. 8 karakter)
              </label>
              <input
                id="reg-password"
                type="password"
                className={`input ${fieldErrors.password ? 'input-error' : ''}`}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'err-reg-pass' : undefined}
              />
              {fieldErrors.password && (
                <span id="err-reg-pass" className="field-error">
                  {fieldErrors.password[0]}
                </span>
              )}
            </div>

            <div className="field">
              <label className="field-label" htmlFor="reg-password-confirm">
                Konfirmasi Password
              </label>
              <input
                id="reg-password-confirm"
                type="password"
                className={`input ${fieldErrors.password_confirmation ? 'input-error' : ''}`}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                aria-invalid={Boolean(fieldErrors.password_confirmation)}
                aria-describedby={fieldErrors.password_confirmation ? 'err-reg-pass-confirm' : undefined}
              />
              {fieldErrors.password_confirmation && (
                <span id="err-reg-pass-confirm" className="field-error">
                  {fieldErrors.password_confirmation[0]}
                </span>
              )}
            </div>

            <button type="submit" className="btn btn-primary btn-lg btn-full" disabled={isSubmitting}>
              {isSubmitting ? 'Mendaftar...' : 'Buat Akun'}
            </button>
          </form>

          <p style={{ margin: '18px 0 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
            Sudah punya akun?{' '}
            <Link
              to={redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}
              style={{ color: 'var(--accent-primary)', fontWeight: 600 }}
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}

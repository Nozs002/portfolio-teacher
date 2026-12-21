import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../lib/i18n';
import '../../styles/login.css';

const copy = {
  vi: {
    title: 'Chào mừng trở lại', password: 'Mật khẩu', login: 'Đăng nhập', loading: 'Đang kết nối…',
    google: 'Đăng nhập bằng Google', forgot: 'Quên mật khẩu?', back: 'Mở hệ thống quản lý',
    show: 'Hiện mật khẩu', hide: 'Ẩn mật khẩu', theme: 'Đổi giao diện sáng / tối',
    unavailable: 'Đăng nhập hiện chưa sẵn sàng. Vui lòng thử lại sau.',
    recovery: 'Dùng tài khoản Google đã liên kết, hoặc khôi phục tài khoản từ bảng điều khiển Supabase của bạn.',
    errors: {
      invalid_credentials: 'Email hoặc mật khẩu không chính xác.',
      access_denied: 'Tài khoản này không có quyền quản trị.',
      service_unavailable: 'Không thể kết nối dịch vụ đăng nhập. Vui lòng thử lại sau.',
      google_disabled: 'Đăng nhập Google chưa được bật trong Supabase.',
      oauth_cancelled: 'Bạn đã hủy đăng nhập Google.',
      oauth_failed: 'Đăng nhập Google chưa hoàn tất. Vui lòng thử lại.',
      invalid_request: 'Yêu cầu không hợp lệ. Vui lòng thử lại từ trang đăng nhập.',
    },
  },
  en: {
    title: 'Welcome Back', password: 'Password', login: 'Login', loading: 'Connecting…',
    google: 'Sign in with Google', forgot: 'Forgot password?', back: 'Open content management',
    show: 'Show password', hide: 'Hide password', theme: 'Toggle light / dark theme',
    unavailable: 'Sign-in is not available yet. Please try again later.',
    recovery: 'Use your linked Google account, or recover your account from your Supabase dashboard.',
    errors: {
      invalid_credentials: 'The email or password is incorrect.',
      access_denied: 'This account does not have administrator access.',
      service_unavailable: 'Unable to reach the sign-in service. Please try again later.',
      google_disabled: 'Google sign-in is disabled in Supabase.',
      oauth_cancelled: 'Google sign-in was cancelled.',
      oauth_failed: 'Google sign-in was not completed. Please try again.',
      invalid_request: 'Invalid request. Please try again from the sign-in page.',
    },
  },
} as const;

function Icon({ name }: { name: 'mail' | 'lock' | 'eye' | 'moon' }) {
  return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    {name === 'mail' && <><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m3 7 9 6 9-6" /></>}
    {name === 'lock' && <><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>}
    {name === 'eye' && <><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>}
    {name === 'moon' && <path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10Z" />}
  </svg>;
}

function NetworkBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    let width = window.innerWidth, height = window.innerHeight;
    const points = Array.from({ length: Math.min(40, Math.floor(width * height / 28000)) }, () => ({
      x: Math.random() * width, y: Math.random() * height, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3,
    }));
    const resize = () => { canvas.width = width = window.innerWidth; canvas.height = height = window.innerHeight; };
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of points) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(87,109,206,.25)'; ctx.fill();
      }
      for (let i = 0; i < points.length; i++) for (let j = i + 1; j < points.length; j++) {
        const a = points[i], b = points[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance < 150) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(87,109,206,${(1 - distance / 150) * .12})`; ctx.stroke();
        }
      }
      frame = requestAnimationFrame(animate);
    };
    resize(); animate(); window.addEventListener('resize', resize);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas className="login-network" ref={canvasRef} aria-hidden="true" />;
}

export default function LoginForm({ locale, configured, error }: { locale: Locale; configured: boolean; error: string }) {
  const t = copy[locale];
  const [showPassword, setShowPassword] = useState(false);
  const [dark, setDark] = useState(false);
  const [busy, setBusy] = useState(false);
  const [recovery, setRecovery] = useState(false);
  useEffect(() => {
    try { setDark(localStorage.getItem('portfolio-login-theme') === 'dark'); } catch { /* Storage can be unavailable. */ }
  }, []);
  const toggleTheme = () => {
    setDark(!dark);
    try { localStorage.setItem('portfolio-login-theme', dark ? 'light' : 'dark'); } catch { /* Theme still works for this page. */ }
  };
  const errorMessage = Object.hasOwn(t.errors, error) ? t.errors[error as keyof typeof t.errors] : null;
  return <div className="login-body" data-theme={dark ? 'dark' : 'light'}>
    <NetworkBackground />
    <div className="login-tools">
      <nav aria-label={locale === 'vi' ? 'Ngôn ngữ' : 'Language'}>
        <a href="/admin/login/?lang=vi" lang="vi" aria-current={locale === 'vi' ? 'true' : undefined}>VI</a>
        <span aria-hidden="true">/</span>
        <a href="/admin/login/?lang=en" lang="en" aria-current={locale === 'en' ? 'true' : undefined}>EN</a>
      </nav>
      <button type="button" className="login-theme" onClick={toggleTheme} aria-label={t.theme} aria-pressed={dark}>
        {dark ? <span aria-hidden="true">☀</span> : <Icon name="moon" />}
      </button>
    </div>
    <main className="login-main">
      <div className="login-container">
        <div className="login-illustration"><img src="/login/illustration.jpg" alt="" width="830" height="1024" /></div>
        <section className="login-card" aria-labelledby="login-title">
          <h1 id="login-title">{t.title}</h1>
          <form id="password-login-form" action="/api/auth/password/" method="post" onSubmit={() => setBusy(true)}>
            <input type="hidden" name="lang" value={locale} />
            <div className="login-row">
              <label htmlFor="login-email">Email</label>
              <div className="login-input-wrap"><Icon name="mail" />
                <input id="login-email" name="email" type="email" inputMode="email" autoComplete="username" autoCapitalize="none" spellCheck={false} enterKeyHint="next" placeholder="son@example.com" required maxLength={254} />
              </div>
            </div>
            <div className="login-forgot"><button type="button" onClick={() => setRecovery(!recovery)} aria-expanded={recovery} aria-controls="login-recovery">{t.forgot}</button></div>
            <div className="login-row">
              <label htmlFor="login-password">{t.password}</label>
              <div className="login-input-wrap"><Icon name="lock" />
                <input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" enterKeyHint="go" placeholder="••••••••" required maxLength={1024} />
                <button type="button" className="login-eye" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? t.hide : t.show} aria-pressed={showPassword}><Icon name="eye" /></button>
              </div>
            </div>
          </form>
          <div className="login-actions">
            <form className="login-google-form" action="/api/auth/google/" method="post" onSubmit={() => setBusy(true)}>
              <input type="hidden" name="lang" value={locale} />
              <button className="login-google" type="submit" aria-label={t.google} title={t.google} disabled={!configured || busy}>
                <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" /></svg>
              </button>
            </form>
            <button className="login-submit" type="submit" form="password-login-form" disabled={!configured || busy}>{busy ? t.loading : t.login}</button>
          </div>
          <a className="login-back" href={`/admin/?lang=${locale}`}>← {t.back}</a>
        </section>
      </div>
      <div className="login-notices" aria-live="polite">
        {errorMessage && <p role="alert" className="login-error">{errorMessage}</p>}
        {!configured && <p role="status">{t.unavailable}</p>}
        <p id="login-recovery" hidden={!recovery}>{t.recovery}</p>
      </div>
    </main>
  </div>;
}

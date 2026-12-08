import React, { useState } from 'react';
import { FiMail, FiUser, FiKey, FiArrowRight, FiRefreshCw, FiCheckCircle, FiShield } from 'react-icons/fi';

export default function LoginPage({ onLoginSuccess }) {
  const [loginName, setLoginName] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpMeta, setOtpMeta] = useState(null); // { token, expiresAt, localDemoCode }
  const [loadingOtp, setLoadingOtp] = useState(false);
  const [loginErr, setLoginErr] = useState('');
  const [loginInfo, setLoginInfo] = useState('');

  const isLocalVite =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoginErr('');
    setLoginInfo('');

    const cleanName = loginName.trim();
    const cleanEmail = loginEmail.trim().toLowerCase();

    if (!cleanName) {
      setLoginErr('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setLoginErr('Please enter a valid email address.');
      return;
    }

    setLoadingOtp(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: cleanName, email: cleanEmail }),
      });

      if (res.status === 404 && isLocalVite) {
        // Local Vite dev server fallback when Vercel serverless functions aren't running
        const localCode = String(Math.floor(1000 + Math.random() * 9000));
        setOtpMeta({ localDemoCode: localCode, expiresAt: Date.now() + 10 * 60 * 1000 });
        setOtpStep(true);
        setLoginInfo(`Local dev mode — use verification code: ${localCode}`);
        return;
      }

      const data = await res.json();
      if (!data.ok) {
        setLoginErr(data.error || 'Failed to send verification code.');
      } else {
        setOtpMeta({ token: data.token, expiresAt: data.expiresAt });
        setOtpStep(true);
        if (data.mail_sent) {
          setLoginInfo(`A 4-digit code was sent to ${cleanEmail}.`);
        } else if (data.demo_code) {
          setLoginInfo(`Email SMTP not configured yet — use code: ${data.demo_code}`);
        }
      }
    } catch {
      if (isLocalVite) {
        const localCode = String(Math.floor(1000 + Math.random() * 9000));
        setOtpMeta({ localDemoCode: localCode, expiresAt: Date.now() + 10 * 60 * 1000 });
        setOtpStep(true);
        setLoginInfo(`Local dev mode — use verification code: ${localCode}`);
      } else {
        setLoginErr('Could not reach authentication server. Please try again.');
      }
    } finally {
      setLoadingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoginErr('');

    const cleanName = loginName.trim();
    const cleanEmail = loginEmail.trim().toLowerCase();
    const cleanCode = otpCode.trim();

    if (!/^\d{4}$/.test(cleanCode)) {
      setLoginErr('Please enter the 4-digit code.');
      return;
    }

    if (otpMeta?.localDemoCode) {
      if (Date.now() > otpMeta.expiresAt) {
        setLoginErr('Code expired. Please request a new 4-digit code.');
        return;
      }
      if (cleanCode !== otpMeta.localDemoCode) {
        setLoginErr('Invalid 4-digit code. Please check and try again.');
        return;
      }
      onLoginSuccess({ name: cleanName, email: cleanEmail });
      return;
    }

    setLoadingOtp(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: cleanEmail,
          code: cleanCode,
          token: otpMeta?.token,
          expiresAt: otpMeta?.expiresAt,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setLoginErr(data.error || 'Invalid verification code.');
      } else {
        onLoginSuccess({ name: cleanName, email: cleanEmail });
      }
    } catch {
      setLoginErr('Verification failed. Please try again.');
    } finally {
      setLoadingOtp(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Hero Brand Header */}
        <div className="login-hero">
          <div className="login-logo-wrap">
            <img src="/spc-logo.jpg" alt="StockPulse Checker Logo" className="login-logo-img" />
          </div>
          <h1 className="login-brand-title">StockPulse Checker</h1>
          <p className="login-brand-subtitle">
            Smart Inventory Demand Predictor &bull; Cross-Device Cloud Sync
          </p>
        </div>

        {/* Step 1: Name & Email */}
        {!otpStep ? (
          <form onSubmit={handleSendOtp} className="login-form">
            <div className="login-field">
              <label htmlFor="login-name">
                <FiUser size={14} /> Full Name
              </label>
              <input
                id="login-name"
                type="text"
                placeholder="Enter your full name"
                value={loginName}
                onChange={(e) => setLoginName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="login-email">
                <FiMail size={14} /> Email Address
              </label>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {loginErr && <div className="login-alert login-alert-error">{loginErr}</div>}

            <button type="submit" className="btn btn-primary login-submit-btn" disabled={loadingOtp}>
              {loadingOtp ? (
                <>Sending Code...</>
              ) : (
                <>
                  Send 4-Digit Code <FiArrowRight size={16} />
                </>
              )}
            </button>

            <div className="login-sync-note">
              <FiShield size={14} />
              <span>Sign in with the same email on any device to sync your catalog, sales &amp; feed.</span>
            </div>
          </form>
        ) : (
          /* Step 2: 4-Digit OTP Verification */
          <form onSubmit={handleVerifyOtp} className="login-form">
            {loginInfo && (
              <div className="login-alert login-alert-info">
                <FiCheckCircle size={15} />
                <span>{loginInfo}</span>
              </div>
            )}

            <div className="login-field">
              <label htmlFor="login-otp">
                <FiKey size={14} /> 4-Digit Verification Code
              </label>
              <input
                id="login-otp"
                type="text"
                inputMode="numeric"
                maxLength={4}
                placeholder="• • • •"
                className="login-otp-input"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
                autoFocus
                required
              />
            </div>

            {loginErr && <div className="login-alert login-alert-error">{loginErr}</div>}

            <button type="submit" className="btn btn-primary login-submit-btn" disabled={loadingOtp}>
              {loadingOtp ? 'Verifying...' : 'Verify & Sign In'}
            </button>

            <div className="login-secondary-actions">
              <button
                type="button"
                className="btn-link-subtle"
                onClick={() => {
                  setOtpStep(false);
                  setOtpCode('');
                  setLoginErr('');
                  setLoginInfo('');
                }}
              >
                Change Email
              </button>
              <button
                type="button"
                className="btn-link-subtle"
                onClick={handleSendOtp}
                disabled={loadingOtp}
              >
                <FiRefreshCw size={13} /> Resend Code
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

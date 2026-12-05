'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { accountExistsForEmail, usernameIsTaken } from '@/lib/domain/accounts';
import { COUNTRIES } from '@/lib/marketPreferences';
import { getAppPathUrl } from '@/lib/siteUrl';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/useAuth';
import { isValidUsername, sanitizeUsernameInput } from '@/lib/usernames';
import { Ui44CheckboxInput, Ui44SelectInput, Ui44TextInput } from '@/components/ui44/Inputs';
import { OS44Button } from '@/components/OS44Button';

type AuthStep = 'email' | 'password';
type SignupTermsDocument = { version: string; termsPath: string };

export type AuthExperienceProps = {
  variant: 'standalone' | 'account';
  authenticatedDestination: string | null;
};

function authMessage(message?: string) {
  const normalized = message?.toLowerCase() ?? '';
  if (normalized.includes('rate limit')) {
    return 'Too many email requests were made. Please wait a moment and try again.';
  }
  if (normalized.includes('email not confirmed')) {
    return 'Check your email to verify your account before logging in.';
  }
  if (normalized.includes('invalid login credentials')) {
    return 'That password is incorrect. Try again or use an email login link.';
  }
  return message ?? 'Something went wrong. Please try again.';
}

export function AuthExperience({ variant, authenticatedDestination }: AuthExperienceProps) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [step, setStep] = useState<AuthStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [creatorAccountRequested, setCreatorAccountRequested] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [signupTerms, setSignupTerms] = useState<SignupTermsDocument | null>(null);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [accountExists, setAccountExists] = useState<boolean | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [linkSubmitting, setLinkSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && authenticatedDestination) router.replace(authenticatedDestination);
  }, [authenticatedDestination, loading, router, user]);

  async function loadSignupTerms() {
    setSignupTerms(null);
    setTermsAccepted(false);
    try {
      const response = await fetch('/api/auth/signup/terms', { cache: 'no-store' });
      if (!response.ok) throw new Error('Terms unavailable');
      const document = await response.json() as SignupTermsDocument;
      setSignupTerms(document);
    } catch {
      setStatus('Could not load the Terms of Service. Try again to continue.');
    }
  }

  async function continueWithEmail() {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setStatus('Enter your email address to continue.');
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const exists = await accountExistsForEmail(cleanEmail);
      setEmail(cleanEmail);
      setAccountExists(exists);
      setStep('password');
      if (!exists) await loadSignupTerms();
    } catch {
      setStatus('We could not check that email right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 'email') {
      await continueWithEmail();
      return;
    }

    if (password.length < 8) {
      setStatus('Use at least 8 characters for your password.');
      return;
    }

    const cleanDisplayName = displayName.trim();
    const cleanUsername = username.trim();

    if (!accountExists && !cleanDisplayName) {
      setStatus('Enter your name to create your account.');
      return;
    }

    if (!accountExists && !isValidUsername(cleanUsername)) {
      setStatus('Use 3–32 letters, numbers, or underscores for your username.');
      return;
    }
    if (!accountExists && !COUNTRIES.some(country => country.code === countryCode)) {
      setStatus('Choose the country where you live.');
      return;
    }
    if (!accountExists && (!signupTerms || !termsAccepted)) {
      setStatus('Agree to the Terms of Service to create an account.');
      return;
    }

    setSubmitting(true);
    setStatus(null);

    if (accountExists) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setSubmitting(false);
      if (error) {
        setStatus(authMessage(error.message));
        return;
      }
      if (authenticatedDestination) router.push(authenticatedDestination);
      return;
    }

    let existingUsername = false;
    try {
      existingUsername = await usernameIsTaken(cleanUsername);
    } catch {
      setSubmitting(false);
      setStatus('We could not check that username right now. Please try again.');
      return;
    }

    if (existingUsername) {
      setSubmitting(false);
      setStatus('That username is already taken. Choose another one.');
      return;
    }

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email,
          password,
          displayName: cleanDisplayName,
          username: cleanUsername,
          countryCode,
          creatorAccountRequested,
          termsAccepted,
          termsVersion: signupTerms?.version,
        }),
      });
      const data = await response.json() as {
        error?: string;
        code?: string;
        session?: { accessToken: string; refreshToken: string } | null;
      };
      if (!response.ok) {
        setStatus(authMessage(data.error));
        if (data.code === 'signup_terms_stale') await loadSignupTerms();
        return;
      }

      if (data.session) {
        const sessionResult = await supabase.auth.setSession({ access_token: data.session.accessToken, refresh_token: data.session.refreshToken });
        if (sessionResult.error) {
          setStatus(authMessage(sessionResult.error.message));
          return;
        }
        router.replace('/profile/edit');
        return;
      }
      router.replace('/account/confirmation');
    } catch {
      setStatus('Account creation is temporarily unavailable. Try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function sendEmailLink() {
    if (linkSubmitting) return;
    setLinkSubmitting(true);
    setStatus(null);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: getAppPathUrl('/'), shouldCreateUser: false },
    });
    setLinkSubmitting(false);
    setStatus(error ? authMessage(error.message) : 'Check your email for your login link.');
  }

  function changeEmail() {
    setStep('email');
    setPassword('');
    setDisplayName('');
    setUsername('');
    setCountryCode('');
    setCreatorAccountRequested(false);
    setSignupTerms(null);
    setTermsAccepted(false);
    setAccountExists(null);
    setStatus(null);
  }

  const isLogin = accountExists === true;
  const titleId = variant === 'account' ? 'account-auth-title' : 'login-title';

  return (
    <section className="login-shell" aria-labelledby={titleId} data-auth-variant={variant}>
      <div className="login-copy">
        <h1 id={titleId} className="os-type-page-title ui44-type ui44-type-page-title">
          {step === 'email' ? '44OS' : isLogin ? 'Welcome back' : 'Create your account'}
        </h1>
        <p className="os-type-body">
          {step === 'email'
            ? 'Enter your email to get started.'
            : isLogin
              ? 'Enter your password to log in.'
              : 'Add your public name, username, and country, then choose a password. We’ll email you if verification is required.'}
        </p>
      </div>

      <form className="login-form" onSubmit={handleSubmit}>
        {step === 'email' ? (
          <label className="login-field">
            <span className="os-type-field-title">Email</span>
            <Ui44TextInput
              className="os-input-field os-input-large"
              type="email"
              value={email}
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              autoFocus
              onChange={event => {
                setEmail(event.target.value);
                setStatus(null);
              }}
            />
          </label>
        ) : (
          <>
            <div className="login-email-summary">
              <span>{email}</span>
              <button type="button" onClick={changeEmail} disabled={submitting}>Change</button>
            </div>
            {!isLogin && (
              <label className="login-field">
                <span className="os-type-field-title">Name</span>
                <Ui44TextInput
                  className="os-input-field os-input-large"
                  type="text"
                  value={displayName}
                  autoComplete="name"
                  maxLength={80}
                  required
                  autoFocus
                  onChange={event => {
                    setDisplayName(event.target.value);
                    setStatus(null);
                  }}
                />
              </label>
            )}
            {!isLogin && (
              <label className="login-field">
                <span className="os-type-field-title">Country</span>
                <Ui44SelectInput
                  value={countryCode}
                  required
                  autoComplete="country"
                  onChange={event => {
                    setCountryCode(event.target.value);
                    setStatus(null);
                  }}
                >
                  <option value="">Choose your country</option>
                  {COUNTRIES.map(country => (
                    <option key={country.code} value={country.code}>{country.name}</option>
                  ))}
                </Ui44SelectInput>
              </label>
            )}
            {!isLogin && (
              <label className="login-field">
                <span className="os-type-field-title">Username</span>
                <Ui44TextInput
                  className="os-input-field os-input-large"
                  type="text"
                  value={username}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  minLength={3}
                  maxLength={32}
                  pattern="[A-Za-z0-9_]{3,32}"
                  required
                  onChange={event => {
                    setUsername(sanitizeUsernameInput(event.target.value));
                    setStatus(null);
                  }}
                />
              </label>
            )}
            {!isLogin && (
              <label className="login-creator-request">
                <Ui44CheckboxInput
                  checked={creatorAccountRequested}
                  onChange={event => {
                    setCreatorAccountRequested(event.target.checked);
                    setStatus(null);
                  }}
                />
                <span>
                  <strong>Set up a Creator profile</strong>
                  <small>Start shaping your Creator space now. Publishing unlocks only after 44 reviews the profile.</small>
                </span>
              </label>
            )}
            {!isLogin && (
              <div className="login-field">
                {signupTerms ? (
                  <label className="login-creator-request">
                    <Ui44CheckboxInput
                      checked={termsAccepted}
                      required
                      onChange={event => {
                        setTermsAccepted(event.target.checked);
                        setStatus(null);
                      }}
                    />
                    <span>
                      <strong>I agree to the <Link href={signupTerms.termsPath} className="login-legal-link" target="_blank" rel="noopener noreferrer">Terms of Service</Link></strong>
                    </span>
                  </label>
                ) : submitting ? (
                  <p role="status">Loading Terms of Service…</p>
                ) : (
                  <button type="button" onClick={async () => {
                    setSubmitting(true);
                    setStatus(null);
                    try { await loadSignupTerms(); } finally { setSubmitting(false); }
                  }}>Reload Terms of Service</button>
                )}
                <Link href="/legal/privacy" className="login-legal-link" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>
              </div>
            )}
            <label className="login-field">
              <span className="os-type-field-title">Password</span>
              <Ui44TextInput
                className="os-input-field os-input-large"
                type="password"
                value={password}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                minLength={8}
                required
                autoFocus={isLogin}
                onChange={event => {
                  setPassword(event.target.value);
                  setStatus(null);
                }}
              />
            </label>
            {!isLogin && (
              <label className="login-creator-request">
                <Ui44CheckboxInput
                  checked={ageConfirmed}
                  onChange={event => {
                    setAgeConfirmed(event.target.checked);
                    setStatus(null);
                  }}
                />
                <span>
                  <strong>I confirm I am at least 18 years old</strong>
                </span>
              </label>
            )}
          </>
        )}

        <OS44Button
          className="os-button os-button-primary os-button-large login-primary-action"
          type="submit"
          disabled={submitting || (!isLogin && step === 'password' && (!ageConfirmed || !termsAccepted || !signupTerms))}
        >
          {submitting
            ? step === 'email' ? 'Checking…' : 'Working…'
            : step === 'email' ? 'Continue' : isLogin ? 'Log in' : 'Create account'}
        </OS44Button>

        {step === 'password' && isLogin && (
          <OS44Button
            className="os-button os-button-primary os-button-large login-primary-action"
            type="button"
            onClick={() => void sendEmailLink()}
            disabled={linkSubmitting || submitting}
          >
            {linkSubmitting ? 'Sending…' : 'Send login link'}
          </OS44Button>
        )}
        {step === 'password' && isLogin && (
          <OS44Button className="os-button os-button-ghost os-button-compact login-link-action" href="/account/recovery">
            Forgot password?
          </OS44Button>
        )}
      </form>

      {status && <p className="login-status os-type-body-small" role="status" aria-live="polite">{status}</p>}
    </section>
  );
}

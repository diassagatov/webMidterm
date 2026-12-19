import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { errorText } from '../api/client';
import { useAuth } from '../context/AuthContext';

// One form for both /login and /signup.
export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const backTo = location.state?.from || '/';

  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={backTo} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isSignup) await signup(form);
      else await login({ username: form.username, password: form.password });
      navigate(backTo, { replace: true });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  };

  return (
    <form className="card-form" onSubmit={submit}>
      <h1>{isSignup ? 'Sign up' : 'Log in'}</h1>
      <label>Username<input name="username" value={form.username} onChange={change} required /></label>
      {isSignup && (
        <label>Email (optional)<input name="email" type="email" value={form.email} onChange={change} /></label>
      )}
      <label>
        Password
        <input name="password" type="password" value={form.password} onChange={change}
               minLength={isSignup ? 6 : undefined} required />
      </label>
      {error && <p className="error">{error}</p>}
      <button disabled={busy}>{isSignup ? 'Create account' : 'Log in'}</button>
      <p className="muted">
        {isSignup
          ? <>Already have an account? <Link to="/login" state={location.state}>Log in</Link></>
          : <>No account yet? <Link to="/signup" state={location.state}>Sign up</Link></>}
      </p>
    </form>
  );
}

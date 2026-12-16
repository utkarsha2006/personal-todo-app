import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '', bio: user.bio || '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pMsg, setPMsg] = useState(null); // { ok, text }
  const [wMsg, setWMsg] = useState(null);

  const saveProfile = async (e) => {
    e.preventDefault();
    try { const d = await api.updateProfile(form); setUser(d.user); setPMsg({ ok: true, text: 'Profile saved' }); }
    catch (err) { setPMsg({ ok: false, text: err.message }); }
  };
  const savePassword = async (e) => {
    e.preventDefault();
    try { await api.changePassword(pw); setPw({ currentPassword: '', newPassword: '' }); setWMsg({ ok: true, text: 'Password updated' }); }
    catch (err) { setWMsg({ ok: false, text: err.message }); }
  };
  const Msg = ({ m }) => m && <p className={m.ok ? 'success' : 'alert'} role="status">{m.text}</p>;

  return (
    <>
      <div className="page-head"><h1>Profile</h1></div>
      <div className="grid-2">
        <form className="panel" onSubmit={saveProfile}>
          <h2>Your details</h2>
          <Msg m={pMsg} />
          <label>Name<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Email<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Phone<input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
          <label>Bio<textarea rows={3} maxLength={200} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></label>
          <button className="btn primary">Save changes</button>
        </form>

        <form className="panel" onSubmit={savePassword}>
          <h2>Change password</h2>
          <Msg m={wMsg} />
          <label>Current password
            <input type="password" required autoComplete="current-password" value={pw.currentPassword}
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
          </label>
          <label>New password
            <input type="password" required minLength={8} autoComplete="new-password" value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            <small className="muted">At least 8 characters</small>
          </label>
          <button className="btn primary">Update password</button>
        </form>
      </div>
    </>
  );
}

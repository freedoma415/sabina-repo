import React, { useEffect, useState } from 'react';

/**
 * Self-contained modal for updating or resetting Admin / Employee passwords in MySQL.
 *
 * Modes:
 * - mode="change" (logged-in Admin with JWT token): calls POST /auth/change-password
 * - mode="forgot" (Login screen "Forgot Password?"): calls POST /auth/reset-password using .env Recovery Key
 */
export default function ChangePasswordModal({ apiBase, token, mode, isOpen = true, onClose }) {
  const isForgotMode = mode === 'forgot' || !token;

  const [targetRole, setTargetRole] = useState('ADMIN');
  const [accounts, setAccounts] = useState([]);
  const [currentAdminPassword, setCurrentAdminPassword] = useState('');
  const [recoveryKey, setRecoveryKey] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && typeof onClose === 'function') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || isForgotMode) {
      return;
    }
    let active = true;
    const loadAccounts = async () => {
      try {
        const res = await fetch(`${apiBase}/auth/accounts`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (active && Array.isArray(data)) {
            setAccounts(data);
          }
        }
      } catch (_) {
        // Non-fatal: modal still works with role labels
      }
    };
    loadAccounts();
    return () => {
      active = false;
    };
  }, [apiBase, token, isOpen, isForgotMode]);

  if (!isOpen) {
    return null;
  }

  const getUsernameForRole = (role) => {
    const match = accounts.find((a) => String(a.role).toUpperCase() === role);
    return match ? match.username : role === 'ADMIN' ? 'Admin' : 'Employee';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isForgotMode) {
      if (!recoveryKey.trim()) {
        setError('Please enter your Recovery Key from the .env file.');
        return;
      }
    } else if (!currentAdminPassword) {
      setError('Please enter your current Admin password.');
      return;
    }

    if (newPassword.trim().length < 4) {
      setError('New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const endpoint = isForgotMode
        ? `${apiBase}/auth/reset-password`
        : `${apiBase}/auth/change-password`;

      const headers = { 'Content-Type': 'application/json' };
      if (!isForgotMode && token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const body = isForgotMode
        ? { targetRole, recoveryKey: recoveryKey.trim(), newPassword }
        : { targetRole, currentAdminPassword, newPassword };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload.error || `Failed to update password (HTTP ${res.status})`);
      }

      setSuccess(payload.message || 'Password updated successfully.');
      setCurrentAdminPassword('');
      setRecoveryKey('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Could not update password.');
    } finally {
      setSaving(false);
    }
  };

  const inputType = showPasswords ? 'text' : 'password';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.55)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: '#ffffff',
          borderRadius: 16,
          padding: 24,
          boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)',
          color: '#0f172a',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>
            {isForgotMode ? 'Reset Forgotten Password' : 'Change Account Password'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: '#f1f5f9',
              borderRadius: 8,
              width: 32,
              height: 32,
              cursor: 'pointer',
              fontWeight: 700,
            }}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <label style={{ fontSize: 13, fontWeight: 600 }}>
            Account to Update
            <select
              value={targetRole}
              onChange={(e) => {
                setTargetRole(e.target.value);
                setError('');
                setSuccess('');
              }}
              style={{
                width: '100%',
                marginTop: 6,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                fontSize: 14,
              }}
            >
              <option value="ADMIN">Admin ({getUsernameForRole('ADMIN')})</option>
              <option value="EMPLOYEE">Employee ({getUsernameForRole('EMPLOYEE')})</option>
            </select>
          </label>

          {isForgotMode ? (
            <label style={{ fontSize: 13, fontWeight: 600 }}>
              Recovery Key (from shop .env file)
              <input
                type={inputType}
                value={recoveryKey}
                onChange={(e) => setRecoveryKey(e.target.value)}
                placeholder="Enter SABINA_RECOVERY_KEY"
                autoComplete="off"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  marginTop: 6,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  fontSize: 14,
                }}
              />
            </label>
          ) : (
            <label style={{ fontSize: 13, fontWeight: 600 }}>
              Current Admin Password
              <input
                type={inputType}
                value={currentAdminPassword}
                onChange={(e) => setCurrentAdminPassword(e.target.value)}
                placeholder="Enter current Admin password"
                autoComplete="current-password"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  marginTop: 6,
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid #cbd5e1',
                  fontSize: 14,
                }}
              />
            </label>
          )}

          <label style={{ fontSize: 13, fontWeight: 600 }}>
            New Password ({targetRole})
            <input
              type={inputType}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 4 characters"
              autoComplete="new-password"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                marginTop: 6,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                fontSize: 14,
              }}
            />
          </label>

          <label style={{ fontSize: 13, fontWeight: 600 }}>
            Confirm New Password
            <input
              type={inputType}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              autoComplete="new-password"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                marginTop: 6,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                fontSize: 14,
              }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={showPasswords}
              onChange={(e) => setShowPasswords(e.target.checked)}
            />
            Show passwords
          </label>

          {error && (
            <div style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px 12px', borderRadius: 10, fontSize: 13 }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ background: '#f0fdf4', color: '#15803d', padding: '10px 12px', borderRadius: 10, fontSize: 13 }}>
              {success}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: '10px 16px',
                borderRadius: 10,
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              {isForgotMode && success ? 'Back to Login' : 'Close'}
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                padding: '10px 18px',
                borderRadius: 10,
                border: 'none',
                background: saving ? '#94a3b8' : '#2563eb',
                color: '#ffffff',
                cursor: saving ? 'not-allowed' : 'pointer',
                fontWeight: 600,
              }}
            >
              {saving ? 'Updating...' : isForgotMode ? 'Reset Password' : 'Save Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
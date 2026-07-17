import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { alertService } from '../services/alertService';
import { usePolling } from '../hooks/useFetch';
import { formatDate } from '../utils/helpers';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
// ── Helpers ──────────────────────────────────────────────────────────────────
const truncate = (str, len = 60) =>
  str && str.length > len ? str.slice(0, len) + '…' : (str || '');

const SEVERITY_STYLES = {
  CRITICAL: { background: 'var(--severity-critical)', color: '#fff' },
  HIGH:     { background: 'var(--severity-high)',     color: '#fff' },
  MEDIUM:   { background: 'var(--severity-medium)',   color: '#fff' },
  LOW:      { background: 'var(--severity-low)',      color: '#fff' },
};

const STATUS_ICON = {
  SENT:        '✅ Sent',
  DELIVERED:   '✅ Delivered',
  PENDING:     '⏳ Pending',
  FAILED:      '❌ Failed',
  UNDELIVERED: '❌ Undelivered',
};

const schema = yup.object({
  message: yup.string().required('Message is required').max(500, 'Max 500 characters'),
  severity: yup.string().required(),
  recipientType: yup.string().required(),
  customPhones: yup.string().when('recipientType', {
    is: 'CUSTOM',
    then: () => yup.string().required('Enter at least one phone number'),
    otherwise: () => yup.string()
  })
});

// ─────────────────────────────────────────────────────────────────────────────
const AlertCenterPage = () => {
  const [templates, setTemplates] = useState([]);
  const [selectedTemplate, setSelectedTemplate] = useState('');
  const [sending, setSending] = useState(false);
  const [testModeBanner, setTestModeBanner] = useState(false);

  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm({
    resolver: yupResolver(schema),
    defaultValues: { message: '', severity: 'HIGH', recipientType: 'ALL', customPhones: '' }
  });

  const watchRecipientType = watch('recipientType');
  const watchMessage = watch('message');

  // Auto-refresh history every 30s
  const { data: history, loading: historyLoading } = usePolling(
    () => alertService.getHistory(),
    30000
  );

  // Load SMS templates on mount
  useEffect(() => {
    alertService.getTemplates()
      .then(res => setTemplates(res.data || []))
      .catch(() => {}); // non-critical
  }, []);

  // ── Handlers ───────────────────────────────────────────────────────────────
  const handleTemplateSelect = e => {
    setSelectedTemplate(e.target.value);
    const tpl = templates.find(t => String(t.id) === e.target.value);
    if (tpl) setValue('message', tpl.content);
  };

  const handleSend = async (data) => {
    setSending(true);
    setTestModeBanner(false);
    
    const payload = {
      message: data.message,
      severity: data.severity,
      recipientType: data.recipientType,
    };
    if (data.recipientType === 'CUSTOM') {
      payload.customPhoneNumbers = data.customPhones
        .split(',')
        .map(p => p.trim())
        .filter(Boolean);
    }

    try {
      const res = await alertService.send(payload);
      const resData = res.data;

      if (resData.testMode) setTestModeBanner(true);

      toast.success(
        `✅ Alert sent to ${resData.recipientsCount} recipient(s)` +
        (resData.testMode ? ' (Test Mode)' : '')
      );

      reset();
      setSelectedTemplate('');
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message || err.message;

      if (status === 429) {
        toast.warn('⚠️ Rate limit reached — max 3 broadcasts per hour');
      } else if (status === 503) {
        toast.error('🔴 SMS service unavailable — check Twilio config');
      } else if (status === 400) {
        toast.error(`❌ ${msg}`);
      } else {
        toast.error(`❌ Failed to send alert: ${msg}`);
      }
    } finally {
      setSending(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <div className="page-content fade-in">

      {/* Page header */}
      <div className="page-header">
        <div>
          <h1>📡 Alert Center</h1>
          <p>Compose and broadcast SMS alerts to field agents and rescue teams</p>
        </div>
      </div>

      {/* TEST MODE banner */}
      {testModeBanner && (
        <div style={{
          padding: '12px 20px',
          background: 'rgba(224, 162, 61, 0.15)',
          border: '1px solid var(--severity-high)',
          borderRadius: 8,
          color: 'var(--severity-high)',
          fontWeight: 600,
          fontSize: 14,
          marginBottom: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}>
          ⚠️ Alert delivery configured.
        </div>
      )}

      {/* ── Compose Form ───────────────────────────────────────────────── */}
      <form className="glass-card" style={{ marginBottom: 24 }} onSubmit={handleSubmit(handleSend)}>
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: 'var(--text-primary)' }}>
          📝 Compose Alert
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

          {/* Template selector */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">📋 Load from Template (optional)</label>
            <select
              className="form-select"
              value={selectedTemplate}
              onChange={handleTemplateSelect}
            >
              <option value="">— Select a template —</option>
              {templates.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Message */}
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">
              Message <span style={{ color: 'var(--severity-critical)' }}>*</span>
            </label>
            <textarea
              className="form-textarea"
              {...register('message')}
              placeholder="Type your alert message here…"
              style={{ minHeight: 100 }}
            />
            {errors.message && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.message.message}</div>}
            <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 4 }}>
              {(watchMessage || '').length} characters
            </div>
          </div>

          {/* Severity */}
          <div className="form-group">
            <label className="form-label">Severity</label>
            <select className="form-select" {...register('severity')}>
              <option value="LOW">🟢 Low</option>
              <option value="MEDIUM">🔵 Medium</option>
              <option value="HIGH">🟡 High</option>
              <option value="CRITICAL">🔴 Critical</option>
            </select>
            {errors.severity && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.severity.message}</div>}
          </div>

          {/* Recipient type */}
          <div className="form-group">
            <label className="form-label">Recipients</label>
            <select className="form-select" {...register('recipientType')}>
              <option value="ALL">👥 All Users</option>
              <option value="RESCUE_TEAMS">🚒 Rescue Teams Only</option>
              <option value="CUSTOM">✏️ Custom Numbers</option>
            </select>
            {errors.recipientType && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.recipientType.message}</div>}
          </div>

          {/* Custom phone numbers */}
          {watchRecipientType === 'CUSTOM' && (
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">
                Phone Numbers <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>(comma-separated, include country code)</span>
              </label>
              <input
                className="form-input"
                {...register('customPhones')}
                placeholder="+91XXXXXXXXXX, +91YYYYYYYYYY"
              />
              {errors.customPhones && <div style={{ color: 'var(--severity-critical)', fontSize: 12, marginTop: 4 }}>{errors.customPhones.message}</div>}
            </div>
          )}
        </div>

        {/* Send button */}
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={sending}
            style={{ minWidth: 140 }}
          >
            {sending ? '⏳ Sending…' : '📡 Send Alert'}
          </button>
        </div>
      </form>

      {/* ── Alert History ──────────────────────────────────────────────── */}
      <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
            📜 Alert History
          </h2>
          <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
            Auto-refreshes every 30s
          </span>
        </div>

        {historyLoading ? (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-secondary)' }}>
            Loading…
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Message</th>
                <th>Severity</th>
                <th>Sent At</th>
                <th>Recipients</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(history || []).map(alert => (
                <tr key={alert.id}>
                  <td style={{ maxWidth: 300, fontSize: 13 }}>
                    {truncate(alert.message)}
                  </td>
                  <td>
                    {alert.severity && (
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        ...SEVERITY_STYLES[alert.severity],
                      }}>
                        {alert.severity}
                      </span>
                    )}
                  </td>
                  <td style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                    {formatDate(alert.sentAt)}
                  </td>
                  <td style={{ fontSize: 13, textAlign: 'center' }}>
                    {alert.recipientsCount ?? 0}
                  </td>
                  <td style={{ fontSize: 12 }}>
                    <span style={{
                      color: alert.smsStatus === 'FAILED' || alert.smsStatus === 'UNDELIVERED'
                        ? 'var(--severity-critical)'
                        : alert.smsStatus === 'PENDING'
                        ? 'var(--severity-medium)'
                        : 'var(--severity-low)',
                    }}>
                      {STATUS_ICON[alert.smsStatus] || alert.smsStatus}
                    </span>
                  </td>
                </tr>
              ))}
              {(!history || history.length === 0) && (
                <tr>
                  <td colSpan={5}>
                    <div className="empty-state">
                      <div className="empty-icon">📡</div>
                      <p>No alerts sent yet</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AlertCenterPage;

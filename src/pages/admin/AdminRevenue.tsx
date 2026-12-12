import { useMemo, useState } from 'react'
import { useI18n } from '../../lib/i18n'
import { revenueSummary, useStore } from '../../lib/store'
import { dateLabel, money } from '../../lib/format'
import { methodLabel, paymentStatusLabel } from '../../lib/payments'
import type { PaymentStatus } from '../../lib/types'

export function AdminRevenue() {
  const { t, L, lang } = useI18n()
  const { db } = useStore()
  const summary = revenueSummary(db)
  const [status, setStatus] = useState<'all' | PaymentStatus>('all')

  const rows = useMemo(() => {
    return db.payments
      .filter((payment) => status === 'all' || payment.status === status)
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .map((payment) => ({
        payment,
        student: db.students.find((s) => s.id === payment.studentId),
        course: db.courses.find((c) => c.id === payment.courseId),
      }))
  }, [db, status])

  const split = [
    { label: methodLabel('fawry', lang), value: summary.byMethod.fawry, color: '#f5a623' },
    { label: methodLabel('vodafone', lang), value: summary.byMethod.vodafone, color: '#e60000' },
  ]
  const splitTotal = Math.max(1, split.reduce((sum, item) => sum + item.value, 0))

  return (
    <div>
      <div className="admin-head">
        <div>
          <h1>{t('admin.revenue.title')}</h1>
          <p className="hint">{t('admin.revenue.sub')}</p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button type="button" className={`chip${status === 'all' ? ' on' : ''}`} onClick={() => setStatus('all')}>
            {t('home.all')}
          </button>
          {(['paid', 'pending', 'failed'] as PaymentStatus[]).map((item) => (
            <button
              key={item}
              type="button"
              className={`chip${status === item ? ' on' : ''}`}
              onClick={() => setStatus(item)}
            >
              {paymentStatusLabel(item, lang)}
            </button>
          ))}
        </div>
      </div>

      <div className="stat-strip">
        <div>
          <b>{money(summary.total, lang)}</b>
          <span>{t('admin.revenue.total')} · {summary.paidCount}</span>
        </div>
        <div>
          <b>{money(summary.pendingTotal, lang)}</b>
          <span>{t('admin.revenue.pending')} · {summary.pendingCount}</span>
        </div>
        {split.map((item) => (
          <div key={item.label}>
            <b>{money(item.value, lang)}</b>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="card pad" style={{ marginTop: 16 }}>
        <span className="micro">{t('admin.revenue.byMethod')}</span>
        <div style={{ display: 'flex', height: 12, marginTop: 12, borderRadius: 99, overflow: 'hidden' }}>
          {split.map((item) => (
            <span
              key={item.label}
              title={`${item.label} · ${money(item.value, lang)}`}
              style={{ width: `${(item.value / splitTotal) * 100}%`, background: item.color }}
            />
          ))}
        </div>
        <div className="row" style={{ gap: 18, marginTop: 10 }}>
          {split.map((item) => (
            <span key={item.label} className="hint">
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  background: item.color,
                  marginInlineEnd: 6,
                  borderRadius: 2,
                }}
              />
              {item.label} · {Math.round((item.value / splitTotal) * 100)}%
            </span>
          ))}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16, overflow: 'hidden' }}>
        <div className="pad" style={{ paddingBottom: 10 }}>
          <span className="micro">{t('admin.revenue.tx')} · {rows.length}</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>{t('admin.revenue.date')}</th>
              <th>{t('admin.revenue.student')}</th>
              <th>{t('admin.revenue.course')}</th>
              <th>{t('admin.revenue.method')}</th>
              <th>{t('admin.revenue.ref')}</th>
              <th>{t('admin.revenue.status')}</th>
              <th style={{ textAlign: 'end' }}>{t('admin.revenue.amount')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ payment, student, course }) => (
              <tr key={payment.id}>
                <td className="tnum">{dateLabel(payment.createdAt, lang)}</td>
                <td>{student?.name ?? '—'}</td>
                <td>{course ? L(course.title) : '—'}</td>
                <td>{methodLabel(payment.method, lang)}</td>
                <td className="tnum" dir="ltr">{payment.reference}</td>
                <td>
                  <span
                    className={`badge ${
                      payment.status === 'paid' ? 'ok' : payment.status === 'pending' ? 'warn' : 'bad'
                    }`}
                  >
                    {paymentStatusLabel(payment.status, lang)}
                  </span>
                </td>
                <td className="tnum" style={{ textAlign: 'end' }}>{money(payment.amount, lang)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

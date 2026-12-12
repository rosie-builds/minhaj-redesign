import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useI18n } from '../../lib/i18n'
import { useStore } from '../../lib/store'
import { money } from '../../lib/format'
import { createIntent, methodColor, methodLabel, paymentsConfig, type IntentResult } from '../../lib/payments'
import type { PaymentMethod } from '../../lib/types'
import { Icon } from '../../components/Icon'

type Step = 'choose' | 'instructions' | 'done'

export function Checkout() {
  const { slug } = useParams()
  const { t, L, lang } = useI18n()
  const { db, currentStudent, recordPayment, markPaymentPaid, enroll, notify } = useStore()
  const navigate = useNavigate()

  const course = db.courses.find((c) => c.slug === slug)
  const [method, setMethod] = useState<PaymentMethod>('fawry')
  const [step, setStep] = useState<Step>('choose')
  const [intent, setIntent] = useState<IntentResult | null>(null)
  const [paymentId, setPaymentId] = useState<string | null>(null)
  const [txId, setTxId] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (!course) {
    return (
      <main className="page page-narrow">
        <div className="empty" style={{ marginTop: 40 }}>{t('course.notfound')}</div>
      </main>
    )
  }

  if (!currentStudent) {
    return (
      <main className="page page-narrow">
        <div className="empty" style={{ marginTop: 40 }}>
          <p style={{ marginBottom: 14 }}>{t('checkout.needlogin')}</p>
          <Link to={`/signin?next=/checkout/${course.slug}`} className="btn">
            {t('nav.signin')}
          </Link>
        </div>
      </main>
    )
  }

  const start = async () => {
    setBusy(true)
    setError('')
    try {
      const created = await createIntent(method, course.price)
      const payment = recordPayment({
        studentId: currentStudent.id,
        courseId: course.id,
        amount: course.price,
        method,
        status: 'pending',
        reference: created.reference,
        createdAt: new Date().toISOString(),
        paidAt: null,
        meta: txId ? { txId } : {},
      })
      setIntent(created)
      setPaymentId(payment.id)
      setStep('instructions')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const confirm = () => {
    if (!paymentId) return
    markPaymentPaid(paymentId)
    enroll(currentStudent.id, course.id, paymentId)
    setStep('done')
    notify(t('checkout.success'))
  }

  return (
    <main className="page page-narrow">
      <div className="checkout">
        <div>
          <div className="section" style={{ marginTop: 0 }}>
            <div className="section-head">
              <div>
                <h2 style={{ fontSize: 22 }}>{t('checkout.title')}</h2>
                <p>{L(course.title)}</p>
              </div>
              <span className="demo-flag">
                <Icon name="lock" size={12} /> {t('checkout.demo')}
              </span>
            </div>

            {step === 'choose' && (
              <div className="stack" style={{ gap: 14 }}>
                <span className="micro">{t('checkout.method')}</span>
                {(['fawry', 'vodafone'] as PaymentMethod[]).map((item) => (
                  <label key={item} className={`method${method === item ? ' on' : ''}`}>
                    <input
                      type="radio"
                      name="method"
                      checked={method === item}
                      onChange={() => setMethod(item)}
                      style={{ marginTop: 4 }}
                    />
                    <span className="method-logo" style={{ background: methodColor(item) }}>
                      {item === 'fawry' ? 'F' : 'V'}
                    </span>
                    <span className="grow">
                      <b>{methodLabel(item, lang)}</b>
                      <p>
                        {item === 'fawry'
                          ? lang === 'ar'
                            ? 'كود مرجعي تدفعه في أي فرع فوري أو من تطبيق myFawry.'
                            : 'A reference code you pay at any Fawry outlet or the myFawry app.'
                          : lang === 'ar'
                            ? 'تحويل من محفظتك على رقم المحفظة، وبعدها تأكيد رقم العملية.'
                            : 'Transfer from your wallet to the platform wallet, then confirm the transaction id.'}
                      </p>
                    </span>
                  </label>
                ))}

                {method === 'vodafone' && (
                  <div className="field">
                    <label htmlFor="txid">{t('checkout.txid')}</label>
                    <input
                      id="txid"
                      className="input"
                      value={txId}
                      onChange={(event) => setTxId(event.target.value)}
                      placeholder="VC-000000"
                      dir="ltr"
                    />
                    <span className="hint">{t('checkout.txid.hint')}</span>
                  </div>
                )}

                {error && <p className="error">{error}</p>}

                <button type="button" className="btn btn-accent" onClick={start} disabled={busy}>
                  {busy ? t('common.loading') : t('checkout.pay')} <Icon name="arrow" size={16} />
                </button>
                <p className="hint">{t('checkout.demo.note')}</p>
              </div>
            )}

            {step === 'instructions' && intent && (
              <div className="stack" style={{ gap: 16 }}>
                <div className="card pad stack">
                  <span className="micro">
                    {methodLabel(method, lang)} · {paymentsConfig.mode === 'live' ? 'LIVE' : t('checkout.demo')}
                  </span>
                  <p>{L(intent.instructions)}</p>
                  {method === 'fawry' ? (
                    <>
                      <span className="micro">{t('checkout.fawry.code')}</span>
                      <div className="ref-code" dir="ltr">{intent.reference}</div>
                      {intent.expiresAt && (
                        <span className="hint">
                          {t('checkout.fawry.expire')} {new Date(intent.expiresAt).toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB')}
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="micro">{t('checkout.txid')}</span>
                      <div className="ref-code" dir="ltr">{txId || intent.reference}</div>
                    </>
                  )}
                </div>
                <button type="button" className="btn" onClick={confirm}>
                  {t('checkout.confirm.demo')}
                </button>
                <p className="hint">{t('checkout.secure')}</p>
              </div>
            )}

            {step === 'done' && (
              <div className="card pad-lg stack" style={{ alignItems: 'flex-start' }}>
                <span className="badge ok">{t('checkout.success')}</span>
                <h2 style={{ fontSize: 22 }}>{t('checkout.success')}</h2>
                <p style={{ color: 'var(--muted)' }}>{t('checkout.success.body')}</p>
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => navigate(`/learn/${course.slug}`)}
                >
                  {t('checkout.start')} <Icon name="arrow" size={16} />
                </button>
              </div>
            )}
          </div>
        </div>

        <aside className="buybox">
          <div className="card pad stack">
            <span className="micro">{t('checkout.summary')}</span>
            <div className="row" style={{ alignItems: 'flex-start', gap: 12 }}>
              <span
                style={{
                  width: 46,
                  height: 46,
                  flex: '0 0 46px',
                  background: course.accent,
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  borderRadius: 2,
                }}
              >
                {course.glyph}
              </span>
              <div>
                <b style={{ fontSize: 14 }}>{L(course.title)}</b>
                <p className="hint">{L(course.instructor)}</p>
              </div>
            </div>
            <hr className="hr" />
            <div className="row-between">
              <span className="micro">{t('checkout.total')}</span>
              <span className="price">{money(course.price, lang)}</span>
            </div>
            <p className="hint">{t('checkout.secure')}</p>
          </div>
        </aside>
      </div>
    </main>
  )
}

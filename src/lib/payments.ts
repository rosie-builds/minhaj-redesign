import type { Payment, PaymentMethod } from './types'

/**
 * Payment rails for the platform.
 *
 * Everything runs in `demo` mode by default: a purchase is simulated end to end
 * so the whole product is testable with no merchant accounts. Nothing here
 * invents merchant credentials — the live fields stay empty until the owner of
 * the platform pastes real ones into the environment.
 *
 * To go live you need, from the provider:
 *   Vodafone Cash  — a merchant wallet + the merchant API credentials
 *                    (wallet number, merchant id, API key, callback secret).
 *   Fawry          — a merchant code + the FawryPay security key, plus the
 *                    reference-number callback URL registered with them.
 * Set them as VITE_* variables (see README) and switch VITE_PAYMENTS_MODE=live.
 */

export type PaymentsMode = 'demo' | 'live'

export type MethodConfig = {
  id: PaymentMethod
  mode: PaymentsMode
  /** demo values shown to the student so the flow reads like the real thing */
  walletNumber: string
  merchantId: string
  merchantCode: string
  apiBase: string
  /** how long a Fawry reference number stays payable */
  referenceTtlHours: number
  fee: number
}

const env = import.meta.env

export const paymentsConfig: { mode: PaymentsMode; methods: Record<PaymentMethod, MethodConfig> } = {
  mode: (env.VITE_PAYMENTS_MODE as PaymentsMode) || 'demo',
  methods: {
    vodafone: {
      id: 'vodafone',
      mode: (env.VITE_PAYMENTS_MODE as PaymentsMode) || 'demo',
      walletNumber: env.VITE_VODAFONE_WALLET || '010 0000 0000',
      merchantId: env.VITE_VODAFONE_MERCHANT_ID || '',
      merchantCode: '',
      apiBase: env.VITE_VODAFONE_API_BASE || 'https://api.vodafonecash.example',
      referenceTtlHours: 24,
      fee: 0,
    },
    fawry: {
      id: 'fawry',
      mode: (env.VITE_PAYMENTS_MODE as PaymentsMode) || 'demo',
      walletNumber: '',
      merchantId: '',
      merchantCode: env.VITE_FAWRY_MERCHANT_CODE || '',
      apiBase: env.VITE_FAWRY_API_BASE || 'https://atfawry.fawrystaging.com',
      referenceTtlHours: 48,
      fee: 0,
    },
  },
}

export const methodLabel = (method: PaymentMethod, lang: 'ar' | 'en') =>
  lang === 'ar'
    ? { vodafone: 'فودافون كاش', fawry: 'فوري' }[method]
    : { vodafone: 'Vodafone Cash', fawry: 'Fawry' }[method]

export const methodColor = (method: PaymentMethod) => (method === 'vodafone' ? '#e60000' : '#f5a623')

export const isLive = () => paymentsConfig.mode === 'live'

const digits = (n: number) => Array.from({ length: n }, () => Math.floor(Math.random() * 10)).join('')

/** Fawry hands the customer an 8-digit reference number to pay at any outlet. */
export const newFawryReference = () => digits(8)

export const newVodafoneReference = () => `VC-${digits(6)}`

export type IntentResult = {
  reference: string
  expiresAt: string | null
  instructions: { ar: string; en: string }
}

/**
 * Creates a payment intent. In demo mode this is local and instant. In live mode
 * it posts to the provider through the platform's own backend (the call is left
 * to the deployment's serverless function, keyed by the env vars above).
 */
export async function createIntent(
  method: PaymentMethod,
  amount: number,
): Promise<IntentResult> {
  const config = paymentsConfig.methods[method]
  if (paymentsConfig.mode === 'live') {
    if (method === 'fawry' && !config.merchantCode) {
      throw new Error('Fawry merchant code is not configured (VITE_FAWRY_MERCHANT_CODE).')
    }
    if (method === 'vodafone' && !config.merchantId) {
      throw new Error('Vodafone Cash merchant id is not configured (VITE_VODAFONE_MERCHANT_ID).')
    }
    throw new Error(
      'Live mode needs the provider callback endpoint of this deployment. See README → Payments.',
    )
  }

  const expiresAt =
    method === 'fawry'
      ? new Date(Date.now() + config.referenceTtlHours * 3600_000).toISOString()
      : null

  return {
    reference: method === 'fawry' ? newFawryReference() : newVodafoneReference(),
    expiresAt,
    instructions:
      method === 'fawry'
        ? {
            ar: `ادفع ${amount} ج.م في أي فرع فوري أو من تطبيق myFawry بالكود المرجعي. الكود صالح ${config.referenceTtlHours} ساعة.`,
            en: `Pay ${amount} EGP at any Fawry outlet or the myFawry app with this reference code. Valid for ${config.referenceTtlHours} hours.`,
          }
        : {
            ar: `حوّل ${amount} ج.م على محفظة ${config.walletNumber} ثم اكتب رقم العملية هنا للتأكيد.`,
            en: `Send ${amount} EGP to wallet ${config.walletNumber}, then paste the transaction id here to confirm.`,
          },
  }
}

export const paymentStatusLabel = (status: Payment['status'], lang: 'ar' | 'en') =>
  ({
    pending: lang === 'ar' ? 'قيد الانتظار' : 'Pending',
    paid: lang === 'ar' ? 'مدفوع' : 'Paid',
    failed: lang === 'ar' ? 'فشل' : 'Failed',
    expired: lang === 'ar' ? 'منتهي' : 'Expired',
  })[status]

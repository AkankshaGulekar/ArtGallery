import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchCart } from '../features/cart/cartSlice'
import { confirmPayment, placeOrder, startPayment } from '../features/orders/ordersSlice'

const COUNTRY_CODES =
  'AF AX AL DZ AS AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI ' +
  'KH CM CA CV KY CF TD CL CN CO KM CG CD CK CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK ' +
  'FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT VA HN HK HU IS IN ID IR IQ IE ' +
  'IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR ' +
  'MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY ' +
  'PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA ' +
  'SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VE VN ' +
  'VG VI WF EH YE ZM ZW'

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })
const COUNTRIES = COUNTRY_CODES.split(' ')
  .map((code) => regionNames.of(code))
  .sort((a, b) => a.localeCompare(b))

let paypalPromise = null
function loadPayPal(clientId, currency) {
  if (!paypalPromise) {
    paypalPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=${currency}`
      script.onload = () => resolve(window.paypal)
      script.onerror = () => {
        paypalPromise = null
        reject(new Error('PayPal failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return paypalPromise
}

function rupees(amount) {
  return Number(amount).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })
}

export default function CheckoutPage() {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const { items } = useSelector((state) => state.cart)
  const { status, error } = useSelector((state) => state.orders)
  const [form, setForm] = useState({
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    phone: '',
  })
  const [pending, setPending] = useState(null)
  const [placed, setPlaced] = useState(null)
  const [message, setMessage] = useState('')
  const [rate, setRate] = useState(null)
  const [paypalSession, setPaypalSession] = useState(null)
  const paypalRef = useRef(null)

  useEffect(() => {
    if (user) dispatch(fetchCart())
  }, [dispatch, user])

  useEffect(() => {
    fetch('http://localhost:8080/api/config')
      .then((r) => r.json())
      .then((c) => setRate(Number(c.inrPerUsd)))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!paypalSession) return undefined
    const container = paypalRef.current
    let cancelled = false

    loadPayPal(paypalSession.publicKey, paypalSession.currency)
      .then((paypal) => {
        if (cancelled || !container) return
        paypal
          .Buttons({
            createOrder: () => paypalSession.providerOrderId,
            onApprove: async (data) => {
              const result = await dispatch(
                confirmPayment({
                  orderId: paypalSession.orderId,
                  data: { orderID: data.orderID },
                })
              )
              if (confirmPayment.fulfilled.match(result)) {
                setPlaced(result.payload)
                dispatch(fetchCart())
              }
            },
            onCancel: () =>
              setMessage('Payment was cancelled. You can try again with the PayPal button.'),
            onError: () => setMessage('PayPal could not complete the payment. Please try again.'),
          })
          .render(container)
      })
      .catch(() => setMessage('Could not load PayPal. Check your connection and try again.'))

    return () => {
      cancelled = true
      if (container) container.innerHTML = ''
    }
  }, [paypalSession, dispatch])

  function update(field) {
    return (e) => setForm({ ...form, [field]: e.target.value })
  }

  function openPaymentWindow(order, session) {
    if (!window.Razorpay) {
      setMessage('Could not load the payment window. Check your connection and try again.')
      return
    }

    const razorpay = new window.Razorpay({
      key: session.publicKey,
      order_id: session.providerOrderId,
      amount: Math.round(Number(session.amount) * 100),
      currency: session.currency,
      name: 'Art Gallery',
      description: `Order #${order.id}`,
      prefill: {
        name: user.name,
        email: user.email,
        contact: form.phone.replace(/\s/g, ''),
      },
      config: {
        display: {
          blocks: {
            upi: { name: 'Pay with UPI', instruments: [{ method: 'upi' }] },
          },
          sequence: ['block.upi'],
          preferences: { show_default_blocks: session.publicKey.startsWith('rzp_test_') },
        },
      },
      handler: async (response) => {
        const result = await dispatch(confirmPayment({ orderId: order.id, data: response }))
        if (confirmPayment.fulfilled.match(result)) {
          setPlaced(result.payload)
          dispatch(fetchCart())
        }
      },
      modal: {
        ondismiss: () =>
          setMessage('Payment was not completed. Your order is saved. Click "Pay now" to try again.'),
      },
    })
    razorpay.open()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    let order = pending
    if (!order) {
      const created = await dispatch(
        placeOrder({
          ...form,
          state: form.state.trim() || undefined,
          phone: form.phone.replace(/\s/g, ''),
        })
      )
      if (!placeOrder.fulfilled.match(created)) return
      order = created.payload
      setPending(order)
    }

    const started = await dispatch(startPayment(order.id))
    if (!startPayment.fulfilled.match(started)) return

    if (started.payload.type === 'PAYPAL') {
      setPaypalSession(started.payload)
      setMessage('Your order is saved. Complete the payment with PayPal below.')
      return
    }
    openPaymentWindow(order, started.payload)
  }

  if (!user) {
    return (
      <div>
        <h1>Checkout</h1>
        <p>
          Please <Link to="/login">log in</Link> to place an order.
        </p>
      </div>
    )
  }

  if (placed) {
    return (
      <div>
        <h1>Thank you!</h1>
        <p>
          Your payment was received. Order #{placed.id} has been placed. Total:{' '}
          {rupees(placed.total)}
        </p>
        <Link to="/orders" className="button">
          View my orders
        </Link>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div>
        <h1>Checkout</h1>
        <p>
          Your cart is empty. <Link to="/shop">Go to the shop</Link>
        </p>
      </div>
    )
  }

  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0)
  const isIndia = form.country === 'India'
  const usd = rate ? (total / rate).toFixed(2) : null

  return (
    <div>
      <h1>Checkout</h1>

      {items.map((item) => (
        <div key={item.id} className="cart-line">
          <div className="cart-info">
            <span>{item.title}</span>
            <span>Qty {item.quantity}</span>
          </div>
          <div className="cart-price">{rupees(Number(item.price) * item.quantity)}</div>
        </div>
      ))}
      <div className="cart-total">
        <strong>Total: {rupees(total)}</strong>
        {form.country && !isIndia && usd && <p>You will pay about ${usd} USD through PayPal.</p>}
      </div>

      <div className="auth-page">
        <h2>Delivery details</h2>
        <form onSubmit={handleSubmit}>
          <fieldset disabled={Boolean(pending)}>
            <select value={form.country} onChange={update('country')} required>
              <option value="">Select country</option>
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Address (house, street, area)"
              value={form.addressLine}
              onChange={update('addressLine')}
              maxLength={300}
              required
            />
            <input
              type="text"
              placeholder="City"
              value={form.city}
              onChange={update('city')}
              maxLength={100}
              required
            />
            <input
              type="text"
              placeholder="State / Region (optional)"
              value={form.state}
              onChange={update('state')}
              maxLength={100}
            />
            <input
              type="text"
              placeholder="Postal / ZIP code"
              value={form.postalCode}
              onChange={update('postalCode')}
              pattern="[A-Za-z0-9][A-Za-z0-9 \-]{2,10}"
              maxLength={11}
              required
            />
            <input
              type="tel"
              placeholder="Phone with country code, like +1 415 555 2671"
              value={form.phone}
              onChange={update('phone')}
              pattern="\+[0-9 ]{7,20}"
              required
            />
          </fieldset>
          {!paypalSession && (
            <button type="submit" disabled={status === 'loading'}>
              {status === 'loading'
                ? 'Please wait...'
                : pending
                  ? 'Pay now'
                  : isIndia
                    ? 'Place order & pay'
                    : 'Continue to PayPal'}
            </button>
          )}
        </form>
        {paypalSession && <div ref={paypalRef} />}
        {message && <p>{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  )
}
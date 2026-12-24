import '../../styles/PaymentPage.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '../../api/client'
import { ErrorNote, money } from '../../components/ui'
import type { Order, Payment } from '../../types'

type PaymentOutcome = 'success' | 'failure'

export const PaymentPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [outcome, setOutcome] = useState<PaymentOutcome | null>(null)

  const order = useQuery({
    queryKey: ['order', id],
    enabled: Boolean(id),
    queryFn: async () => (await api.get<Order>(`/api/orders/${id}`)).data,
  })

  const payment = useQuery({
    queryKey: ['payment', id],
    enabled: Boolean(id),
    queryFn: async () =>
      (await api.get<Payment>(`/api/payments/order/${id}`)).data,
  })

  const verifyPayment = useMutation({
    mutationFn: (success: boolean) =>
      api.post(`/api/payments/${payment.data!.id}/verify`, { success }),
    onSuccess: async (_response, success) => {
      setOutcome(success ? 'success' : 'failure')
      await queryClient.invalidateQueries({ queryKey: ['order', id] })
      await queryClient.invalidateQueries({ queryKey: ['payment', id] })
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
  })

  if (order.isLoading || payment.isLoading) {
    return <p className="paymentpage-loading">Preparing secure checkout…</p>
  }

  if (order.isError || payment.isError || !order.data || !payment.data) {
    return (
      <section className="paymentpage-state">
        <ErrorNote msg={errorMessage(order.error ?? payment.error)} />
        <button className="btn" onClick={() => navigate('/cart')}>
          Return to cart
        </button>
      </section>
    )
  }

  if (outcome) {
    const successful = outcome === 'success'

    return (
      <section className="paymentpage paymentpage-result" aria-live="polite">
        <div className={`paymentpage-result-icon ${successful ? 'is-success' : 'is-failure'}`}>
          {successful ? '✓' : '×'}
        </div>
        <p className="paymentpage-eyebrow">{successful ? 'Payment confirmed' : 'Payment cancelled'}</p>
        <h1>{successful ? 'Your order is on its way.' : 'Payment was not completed.'}</h1>
        <p className="paymentpage-result-copy">
          {successful
            ? `Order ${order.data.id.slice(0, 8)} has been confirmed.`
            : 'Your order was not confirmed. You can return to the cart and try again.'}
        </p>
        <button
          className="btn paymentpage-result-action"
          onClick={() => navigate(successful ? '/' : '/cart')}
        >
          {successful ? 'Back to home' : 'Return to cart'}
        </button>
      </section>
    )
  }

  return (
    <section className="paymentpage">
      <div className="paymentpage-brandbar">
        <div className="paymentpage-brandmark">Q</div>
        <span>QuickChaat checkout</span>
        <span className="paymentpage-secure">⌁ Secure</span>
      </div>

      <div className="paymentpage-layout">
        <div className="paymentpage-main">
          <div className="paymentpage-heading">
            <p className="paymentpage-eyebrow">Checkout</p>
            <h1>Complete your order</h1>
            <p>Review the order details and confirm your payment.</p>
          </div>

          <div className="paymentpage-card">
            <div className="paymentpage-card-heading">
              <div>
                <p className="paymentpage-label">Payment method</p>
                <h2>Card payment</h2>
              </div>
              <div className="paymentpage-card-icons" aria-hidden="true">
                <span>▰</span><span>●</span><span>▱</span>
              </div>
            </div>
            <div className="paymentpage-demo-fields">
              <div className="paymentpage-demo-input">4242 4242 4242 4242 <span>▣</span></div>
              <div className="paymentpage-demo-row">
                <div className="paymentpage-demo-input">12 / 30</div>
                <div className="paymentpage-demo-input">•••</div>
              </div>
            </div>
            <p className="paymentpage-hint">Demo checkout · No real card will be charged.</p>
          </div>

          <ErrorNote msg={verifyPayment.isError ? errorMessage(verifyPayment.error) : undefined} />
          <div className="paymentpage-actions">
            <button
              className="btn paymentpage-confirm"
              disabled={verifyPayment.isPending}
              onClick={() => verifyPayment.mutate(true)}
            >
              {verifyPayment.isPending ? 'Processing…' : `Confirm payment · ${money(order.data.total)}`}
            </button>
            <button
              className="btn-ghost paymentpage-cancel"
              disabled={verifyPayment.isPending}
              onClick={() => verifyPayment.mutate(false)}
            >
              Cancel payment
            </button>
          </div>
        </div>

        <aside className="paymentpage-summary">
          <p className="paymentpage-label">Order summary</p>
          <div className="paymentpage-summary-items">
            {order.data.items.map((item) => (
              <div key={item.menuItemId}>
                <span>{item.name} <small>× {item.quantity}</small></span>
                <span>{money(item.unitPrice * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="paymentpage-total">
            <span>Total</span>
            <strong>{money(order.data.total)}</strong>
          </div>
        </aside>
      </div>
    </section>
  )
}

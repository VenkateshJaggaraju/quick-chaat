import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../../api/client'
import { useAuth } from '../../auth/AuthContext'
import { Empty, StatusBadge, money } from '../../components/ui'
import type { Delivery, Order, Page } from '../../types'

export const MyOrders = () => {
  const { user } = useAuth()
  const [page, setPage] = useState(0)
  const customerOrders = useQuery({
    queryKey: ['orders', page],
    enabled: user?.role === 'CUSTOMER',
    queryFn: async () =>
      (
        await api.post<Page<Order>>('/api/orders/search', {}, {
          params: { page, size: 10 },
        })
      ).data,
  })
  const partnerDeliveries = useQuery({
    queryKey: ['deliveries'],
    enabled: user?.role === 'DELIVERY_PARTNER',
    queryFn: async () => (await api.get<Delivery[]>('/api/delivery-partners/me/deliveries')).data,
  })

  if (user?.role === 'DELIVERY_PARTNER') {
    return (
      <main className="mx-auto max-w-4xl space-y-5 pb-10">
        <header>
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Delivery partner</p>
          <h1 className="mt-1 text-3xl font-bold text-stone-900">My delivery orders</h1>
          <p className="mt-2 text-stone-600">Your assigned delivery history and current work.</p>
        </header>
        {partnerDeliveries.isLoading && <p className="py-8 text-center text-stone-500">Loading your deliveries…</p>}
        {partnerDeliveries.isError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">Could not load delivery history.</p>}
        {partnerDeliveries.data?.length === 0 && <Empty>You don’t have delivery orders yet.</Empty>}
        <div className="space-y-3">
          {partnerDeliveries.data?.map((delivery) => (
            <article key={delivery.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h2 className="font-bold text-stone-900">Order {delivery.orderId.slice(0, 8)}</h2><p className="mt-1 text-xs text-stone-500">{delivery.createdAt ? new Date(delivery.createdAt).toLocaleString() : `Delivery #${delivery.id}`}</p></div>
                <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">{delivery.status.replaceAll('_', ' ')}</span>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-stone-600 sm:grid-cols-2"><p><span className="font-semibold text-stone-800">Pickup:</span> {delivery.pickupAddress || 'Address unavailable'}</p><p><span className="font-semibold text-stone-800">Drop-off:</span> {delivery.dropAddress || 'Address unavailable'}</p></div>
              <Link to="/delivery" className="mt-4 inline-flex text-sm font-semibold text-orange-700 hover:text-orange-900">Manage deliveries →</Link>
            </article>
          ))}
        </div>
      </main>
    )
  }

  const data = customerOrders.data
  if (customerOrders.isLoading) {
    return <p className="py-8 text-center text-stone-500">Loading your orders…</p>
  }
  if (customerOrders.isError) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
        Could not load your orders: {errorMessage(customerOrders.error)}
      </p>
    )
  }
  if (data && data.content.length === 0) return <Empty>No orders yet.</Empty>

  return (
    <div className="myorders-utility-1">
      {data?.content.map((order) => (
        <Link key={order.id} to={`/orders/${order.id}`} className="card myorders-utility-2">
          <div>
            <p className="myorders-utility-3">{order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}</p>
            <p className="myorders-utility-4">{new Date(order.createdAt).toLocaleString()} · {money(order.total)}</p>
            {order.status === 'DELIVERED' && (
              <p className="mt-2 text-sm font-semibold text-orange-700">
                Review your order
              </p>
            )}
          </div>
          <StatusBadge status={order.status} />
        </Link>
      ))}
      {data && data.totalPages > 1 && (
        <div className="myorders-utility-5">
          <button className="btn-ghost" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="myorders-utility-6">Page {page + 1} of {data.totalPages}</span>
          <button className="btn-ghost" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  )
}

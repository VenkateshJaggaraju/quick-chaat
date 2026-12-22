import '../../styles/MyOrders.css'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Empty, StatusBadge, money } from '../../components/ui'
import type { Order, Page } from '../../types'

export const MyOrders = () => {
  const [page, setPage] = useState(0)

  const { data } = useQuery({
    queryKey: ['orders', page],
    queryFn: async () =>
      (
        await api.get<Page<Order>>('/api/orders', {
          params: { page, size: 10 },
        })
      ).data,
  })

  if (data && data.content.length === 0) {
    return <Empty>No orders yet.</Empty>
  }

  return (
    <div className="myorders-utility-1">
      {data?.content.map((order) => (
        <Link
          key={order.id}
          to={`/orders/${order.id}`}
          className="card myorders-utility-2"
        >
          <div>
            <p className="myorders-utility-3">
              {order.items
                .map((item) => `${item.quantity}× ${item.name}`)
                .join(', ')}
            </p>
            <p className="myorders-utility-4">
              {new Date(order.createdAt).toLocaleString()} ·{' '}
              {money(order.total)}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </Link>
      ))}

      {data && data.totalPages > 1 && (
        <div className="myorders-utility-5">
          <button
            className="btn-ghost"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span className="myorders-utility-6">
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            className="btn-ghost"
            disabled={page + 1 >= data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}
import '../../styles/RestaurantMenu.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, errorMessage } from '../../api/client'
import { menuApi } from '../../api/menu'
import { restaurantApi } from '../../api/restaurants'
import { Empty, ErrorNote, StatusBadge, money } from '../../components/ui'
import { isMuttonBoneItem, menuItemImage } from '../../utils/menuItemImage'
import type { MenuItem, Order, OrderStatus, Page } from '../../types'

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string }>> = {
  CONFIRMED: { to: 'ACCEPTED', label: 'Accept' },
  ACCEPTED: { to: 'PREPARING', label: 'Start preparing' },
  PREPARING: { to: 'READY_FOR_PICKUP', label: 'Mark ready' },
}

export const RestaurantOrders = () => {
  const queryClient = useQueryClient()
  const [menuSearch, setMenuSearch] = useState('')
  const [menuPage, setMenuPage] = useState(0)

  const restaurants = useQuery({
    queryKey: ['my-restaurants'],
    queryFn: restaurantApi.mine,
  })

  const restaurant = restaurants.data?.[0]

  const orders = useQuery({
    queryKey: ['restaurant-orders', restaurant?.id],
    enabled: !!restaurant,
    refetchInterval: 5000,
    queryFn: async () =>
      (
        await api.post<Page<Order>>(
          `/api/orders/restaurant/${restaurant!.id}/search`,
          {},
        )
      ).data,
  })

  const menu = useQuery({
    queryKey: ['owner-menu-search', restaurant?.id, menuSearch, menuPage],
    enabled: !!restaurant,
    queryFn: () => menuApi.searchItems(restaurant!.id, menuSearch, menuPage, 9),
  })

  const paginationStart = Math.floor(menuPage / 3) * 3

  const updateOrder = useMutation({
    mutationFn: (update: { id: string; status: OrderStatus; note?: string }) =>
      api.patch(`/api/orders/${update.id}/status`, {
        status: update.status,
        note: update.note,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['restaurant-orders'] }),
  })

  const toggleAvailability = useMutation({
    mutationFn: () => restaurantApi.setOpen(restaurant!.id, !restaurant!.open),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['my-restaurants'] }),
  })

  const removeMenuItem = useMutation({
    mutationFn: (itemId: number) => api.delete(`/api/menu-items/${itemId}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['owner-menu-search'] }),
  })

  if (restaurants.isSuccess && !restaurant) {
    return <Navigate to="/restaurant/new" replace />
  }
  if (!restaurant) return <p>Loading…</p>

  const liveOrders =
    orders.data?.content.filter(
      (order) =>
        ![
          'DELIVERED',
          'CANCELLED',
          'PENDING',
          'INVENTORY_RESERVED',
          'PAYMENT_PENDING',
        ].includes(order.status),
    ) ?? []

  return (
    <div className="space-y-4">
      <div className="card flex items-center justify-between">
        <div>
          <p className="font-semibold">{restaurant.name}</p>
          <p className="text-sm text-stone-500">
            Approval: {restaurant.approvalStatus.toLowerCase()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/restaurant/menu" className="btn">
            Add items
          </Link>
          <button
            className="btn"
            disabled={
              restaurant.approvalStatus !== 'APPROVED' ||
              toggleAvailability.isPending
            }
            onClick={() => toggleAvailability.mutate()}
          >
            {restaurant.open ? 'Close restaurant' : 'Open for orders'}
          </button>
        </div>
      </div>

      <ErrorNote
        msg={
          updateOrder.isError
            ? errorMessage(updateOrder.error)
            : toggleAvailability.isError
              ? errorMessage(toggleAvailability.error)
              : removeMenuItem.isError
                ? errorMessage(removeMenuItem.error)
              : menu.isError
                ? errorMessage(menu.error)
              : undefined
        }
      />

      <section className="space-y-4" aria-labelledby="owner-menu-heading">
        <div>
          <h2 id="owner-menu-heading" className="text-xl font-semibold">
            Menu items
          </h2>
          <p className="text-sm text-stone-500">
            Search and browse your menu.
          </p>
        </div>
        <label className="restaurantmenu-search">
          <span className="sr-only">Search menu items</span>
          <input
            type="search"
            placeholder="Search menu items"
            value={menuSearch}
            onChange={(event) => {
              setMenuSearch(event.target.value)
              setMenuPage(0)
            }}
          />
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="restaurantmenu-search-icon">
            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2.5" />
            <path d="m16 16 5 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </label>
        {menu.isLoading ? <p>Loading menu items…</p> : null}
        {!menu.isLoading && menu.data?.content.length === 0 ? (
          <Empty>No menu items found.</Empty>
        ) : null}
        {menu.data && menu.data.content.length > 0 ? (
          <>
            <ul className="restaurantmenu-grid">
              {menu.data.content.map((item: MenuItem) => (
                <li key={item.id} className="restaurantmenu-card">
                  {menuItemImage(item) ? (
                    <img
                      src={menuItemImage(item)}
                      alt={item.name}
                      className={`restaurantmenu-card-image ${isMuttonBoneItem(item) ? 'mutton-bone-crop' : ''}`}
                    />
                  ) : null}
                  <div className="restaurantmenu-card-body">
                    <p className="restaurantmenu-utility-7">{item.name}</p>
                    <p className="restaurantmenu-utility-9">{money(item.price)}</p>
                    <p className="text-sm text-stone-500">
                      {item.available ? 'Available' : 'Unavailable'}
                    </p>
                    <button
                      className="btn-ghost w-full justify-center text-center text-red-600 hover:bg-red-50 hover:text-red-700"
                      disabled={removeMenuItem.isPending}
                      onClick={() => {
                        if (window.confirm(`Delete ${item.name}?`)) {
                          removeMenuItem.mutate(item.id)
                        }
                      }}
                    >
                      DELETE
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            {menu.data.totalPages > 1 ? (
              <nav className="restaurantmenu-pagination" aria-label="Menu pages">
                <button
                  className="btn-ghost"
                  disabled={menuPage === 0 || menu.isFetching}
                  onClick={() => setMenuPage((current) => current - 1)}
                >
                  Previous
                </button>
                <div className="restaurantmenu-page-numbers">
                  {Array.from(
                    {
                      length: Math.min(3, menu.data.totalPages - paginationStart),
                    },
                    (_, index) => paginationStart + index,
                  ).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      className="btn-ghost restaurantmenu-page-number"
                      aria-current={pageNumber === menuPage ? 'page' : undefined}
                      disabled={menu.isFetching}
                      onClick={() => setMenuPage(pageNumber)}
                    >
                      {pageNumber + 1}
                    </button>
                  ))}
                </div>
                <button
                  className="btn-ghost"
                  disabled={menuPage + 1 >= menu.data.totalPages || menu.isFetching}
                  onClick={() => setMenuPage((current) => current + 1)}
                >
                  Next
                </button>
              </nav>
            ) : null}
          </>
        ) : null}
      </section>

      {liveOrders.length === 0 && <Empty>No active orders right now.</Empty>}

      {liveOrders.map((order) => {
        const next = NEXT[order.status]

        return (
          <div
            key={order.id}
            className="card flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-medium">
                {order.items
                  .map((item) => `${item.quantity}× ${item.name}`)
                  .join(', ')}
              </p>
              <p className="text-sm text-stone-500">
                {money(order.total)} · {order.deliveryAddress}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <StatusBadge status={order.status} />
              {next && (
                <button
                  className="btn"
                  onClick={() =>
                    updateOrder.mutate({ id: order.id, status: next.to })
                  }
                >
                  {next.label}
                </button>
              )}
              {['CONFIRMED', 'ACCEPTED'].includes(order.status) && (
                <button
                  className="btn-ghost"
                  onClick={() =>
                    updateOrder.mutate({
                      id: order.id,
                      status: 'CANCELLED',
                      note: 'Rejected by restaurant',
                    })
                  }
                >
                  Reject
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

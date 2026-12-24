import '../../styles/CartPage.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, errorMessage } from '../../api/client'
import { Empty, ErrorNote, money } from '../../components/ui'
import type { Cart, Order } from '../../types'

export const CartPage = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [address, setAddress] = useState('')

  const cart = useQuery({
    queryKey: ['cart'],
    queryFn: async () => (await api.get<Cart>('/api/cart')).data,
  })

  const refreshCart = () =>
    queryClient.invalidateQueries({ queryKey: ['cart'] })

  const updateQuantity = useMutation({
    mutationFn: (item: { id: number; quantity: number }) =>
      api.put(`/api/cart/items/${item.id}`, { quantity: item.quantity }),
    onSuccess: refreshCart,
  })

  const removeItem = useMutation({
    mutationFn: (id: number) => api.delete(`/api/cart/items/${id}`),
    onSuccess: refreshCart,
  })

  const placeOrder = useMutation({
    mutationFn: async () =>
      (
        await api.post<Order>('/api/orders', {
          deliveryAddress: address,
        })
      ).data,
    onSuccess: (order) => {
      refreshCart()
      navigate(`/payment/${order.id}`)
    },
  })

  if (!cart.data?.items.length) {
    return <Empty>Your cart is empty. Pick a restaurant to start an order.</Empty>
  }

  return (
    <div className="cartpage-utility-1">
      <ul className="cartpage-utility-2">
        {cart.data.items.map((item) => (
          <li
            key={item.menuItemId}
            className="cartpage-utility-3"
          >
            <div>
              <p className="cartpage-utility-4">{item.name}</p>
              <p className="cartpage-utility-5">
                {money(item.unitPrice)} each
              </p>
            </div>

            <div className="cartpage-utility-6">
              <button
                className="btn-ghost"
                aria-label="Decrease"
                onClick={() =>
                  item.quantity > 1
                    ? updateQuantity.mutate({
                        id: item.menuItemId,
                        quantity: item.quantity - 1,
                      })
                    : removeItem.mutate(item.menuItemId)
                }
              >
                −
              </button>
              <span className="cartpage-utility-7">{item.quantity}</span>
              <button
                className="btn-ghost"
                aria-label="Increase"
                onClick={() =>
                  updateQuantity.mutate({
                    id: item.menuItemId,
                    quantity: item.quantity + 1,
                  })
                }
              >
                +
              </button>
              <button
                className="btn-ghost"
                onClick={() => removeItem.mutate(item.menuItemId)}
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="card cartpage-utility-8">
        <p className="cartpage-utility-9">
          <span>Subtotal</span>
          <span>{money(cart.data.subtotal)}</span>
        </p>
        <textarea
          className="input"
          rows={2}
          placeholder="Delivery address"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
        <ErrorNote
          msg={placeOrder.isError ? errorMessage(placeOrder.error) : undefined}
        />
        <button
          className="btn cartpage-utility-10"
          disabled={!address.trim() || placeOrder.isPending}
          onClick={() => placeOrder.mutate()}
        >
          Place order
        </button>
      </div>
    </div>
  )
}

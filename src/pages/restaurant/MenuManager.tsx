import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, errorMessage } from '../../api/client'
import { restaurantApi } from '../../api/restaurants'
import { Empty, ErrorNote, money } from '../../components/ui'
import type { Category, MenuItem } from '../../types'

export default function MenuManager() {
  const queryClient = useQueryClient()
  const [categoryName, setCategoryName] = useState('')
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: '',
    categoryId: '',
  })

  const restaurants = useQuery({
    queryKey: ['my-restaurants'],
    queryFn: restaurantApi.mine,
  })

  const restaurantId = restaurants.data?.[0]?.id

  const menu = useQuery({
    queryKey: ['menu', String(restaurantId)],
    enabled: !!restaurantId,
    queryFn: async () =>
      (
        await api.get<MenuItem[]>(
          `/api/restaurants/${restaurantId}/menu`,
        )
      ).data,
  })

  const categories = useQuery({
    queryKey: ['categories', restaurantId],
    enabled: !!restaurantId,
    queryFn: async () =>
      (
        await api.get<Category[]>(
          `/api/restaurants/${restaurantId}/categories`,
        )
      ).data,
  })

  const refreshMenu = () => {
    queryClient.invalidateQueries({ queryKey: ['menu'] })
    queryClient.invalidateQueries({ queryKey: ['categories'] })
  }

  const toggleAvailability = useMutation({
    mutationFn: (item: MenuItem) =>
      api.patch(`/api/menu-items/${item.id}/availability`, {
        available: !item.available,
      }),
    onSuccess: refreshMenu,
  })

  const removeItem = useMutation({
    mutationFn: (id: number) => api.delete(`/api/menu-items/${id}`),
    onSuccess: refreshMenu,
  })

  const addCategory = useMutation({
    mutationFn: () =>
      api.post(`/api/restaurants/${restaurantId}/categories`, {
        name: categoryName,
      }),
    onSuccess: () => {
      setCategoryName('')
      refreshMenu()
    },
  })

  const addItem = useMutation({
    mutationFn: () =>
      api.post(`/api/restaurants/${restaurantId}/menu-items`, {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        categoryId: form.categoryId ? Number(form.categoryId) : null,
      }),
    onSuccess: () => {
      setForm({ name: '', description: '', price: '', categoryId: '' })
      refreshMenu()
    },
  })

  if (!restaurantId) {
    return (
      <Empty>
        Add your restaurant first.{' '}
        <Link to="/restaurant/new" className="font-medium text-brand underline">
          Add restaurant
        </Link>
      </Empty>
    )
  }

  const mutationWithError = [addCategory, addItem, toggleAvailability, removeItem]
    .find((mutation) => mutation.isError)
  const submitItem = (event: FormEvent) => {
    event.preventDefault()
    addItem.mutate()
  }

  return (
    <div className="space-y-6">
      <ErrorNote
        msg={
          mutationWithError
            ? errorMessage(mutationWithError.error)
            : undefined
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            addCategory.mutate()
          }}
          className="card space-y-2"
        >
          <h2 className="font-semibold">New category</h2>
          <div className="flex gap-2">
            <input
              className="input"
              placeholder="e.g. Starters"
              value={categoryName}
              onChange={(event) => setCategoryName(event.target.value)}
              required
            />
            <button className="btn">Add</button>
          </div>
        </form>

        <form onSubmit={submitItem} className="card space-y-2">
          <h2 className="font-semibold">New item</h2>
          <input
            className="input"
            placeholder="Name"
            value={form.name}
            onChange={(event) =>
              setForm({ ...form, name: event.target.value })
            }
            required
          />
          <input
            className="input"
            placeholder="Description"
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
          <div className="flex gap-2">
            <input
              className="input"
              placeholder="Price"
              inputMode="decimal"
              value={form.price}
              onChange={(event) =>
                setForm({ ...form, price: event.target.value })
              }
              required
            />
            <select
              className="input"
              value={form.categoryId}
              onChange={(event) =>
                setForm({ ...form, categoryId: event.target.value })
              }
              aria-label="Category"
            >
              <option value="">No category</option>
              {categories.data?.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
          <button className="btn">Add item</button>
        </form>
      </div>

      <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
        {menu.data?.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 p-4"
          >
            <span>
              {item.name} · {money(item.price)}{' '}
              <span className="text-xs text-stone-400">{item.category}</span>
            </span>
            <span className="flex gap-2">
              <button
                className="btn-ghost"
                onClick={() => toggleAvailability.mutate(item)}
              >
                {item.available ? 'Mark sold out' : 'Mark available'}
              </button>
              <button
                className="btn-ghost"
                onClick={() => removeItem.mutate(item.id)}
              >
                Delete
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

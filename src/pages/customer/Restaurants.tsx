import '../../styles/Restaurants.css'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { api, errorMessage } from '../../api/client'
import { ErrorNote } from '../../components/ui'
import { useAuth } from '../../auth/AuthContext'
import type { Restaurant } from '../../types'

function restaurantListFrom(payload: unknown): Restaurant[] {
  if (Array.isArray(payload)) return payload as Restaurant[]
  if (!payload || typeof payload !== 'object') {
    throw new Error('The customer restaurants API returned an invalid response.')
  }

  const response = payload as {
    content?: unknown
    restaurants?: unknown
    data?: unknown
    items?: unknown
  }
  for (const value of [
    response.content,
    response.restaurants,
    response.data,
    response.items,
  ]) {
    if (value === undefined || value === null) continue
    try {
      return restaurantListFrom(value)
    } catch {
      // Continue through common response wrappers such as { data: { content: [] } }.
    }
  }

  throw new Error('The customer restaurants API response has no restaurant list.')
}

export const Restaurants = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [showOwnerPrompt, setShowOwnerPrompt] = useState(false)
  const restaurants = useQuery({
    queryKey: ['restaurants', 'customer'],
    enabled: user?.role === 'CUSTOMER',
    queryFn: async () => {
      const response = await api.get<unknown>('/api/restaurants/customer')
      return restaurantListFrom(response.data)
    },
  })
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase()
    return (restaurants.data ?? []).filter((restaurant) =>
      `${restaurant.name} ${restaurant.cuisine ?? ''} ${restaurant.address ?? ''}`
        .toLocaleLowerCase()
        .includes(term),
    )
  }, [restaurants.data, search])

  const continueAsOwner = async () => {
    if (user) await logout()
    setShowOwnerPrompt(false)
    navigate('/login?role=RESTAURANT_OWNER')
  }

  const createOwnerAccount = async () => {
    if (user) await logout()
    setShowOwnerPrompt(false)
    navigate('/register?role=RESTAURANT_OWNER')
  }

  return (
    <section className="restaurants-utility-1">
      <header className="restaurants-utility-2">
        <div className="restaurants-utility-3">
          <div>
          <p className="restaurants-utility-4">Discover</p>
          <h1 className="restaurants-utility-5">Restaurants</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowOwnerPrompt(true)
            }}
            className="restaurants-utility-6"
          >
            Add restaurant
          </button>
        </div>
        <label className="restaurants-utility-7">
          <span className="restaurants-utility-8">Search for restaurant</span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search for restaurant"
            className="restaurants-utility-9"
          />
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="restaurants-utility-10">
            <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2.5" />
            <path d="m16 16 5 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </label>
      </header>

      {user?.role !== 'CUSTOMER' ? (
        <ErrorNote msg="Restaurant browsing is available to customer accounts." />
      ) : null}
      <ErrorNote msg={restaurants.isError ? errorMessage(restaurants.error) : undefined} />
      {restaurants.isLoading ? <p className="restaurants-utility-11">Loading restaurants…</p> : null}
      {!restaurants.isLoading && !restaurants.isError && filtered.length === 0 ? (
        <p className="restaurants-utility-11">No restaurants found.</p>
      ) : null}
      <div className="restaurants-utility-12">
        {filtered.map((restaurant) => (
          <article
            key={restaurant.id}
            className="restaurants-utility-13"
          >
            {restaurant.imageUrl ? (
              <img src={restaurant.imageUrl} alt="" className="restaurants-utility-14" />
            ) : null}
            <div className="restaurants-utility-15">
              <h2 className="restaurants-utility-16">{restaurant.name}</h2>
              {restaurant.cuisine ? <p className="restaurants-utility-17">{restaurant.cuisine}</p> : null}
              {restaurant.address ? <p className="restaurants-utility-17">{restaurant.address}</p> : null}
              <p className="restaurants-utility-18">{restaurant.open ? 'Open' : 'Closed'}</p>
              {restaurant.approvalStatus === 'APPROVED' ? (
                <div className="restaurants-utility-19">
                  <Link
                    to={`/restaurants/${restaurant.id}`}
                    className="restaurants-utility-20"
                  >
                    Menu
                  </Link>
                </div>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      {showOwnerPrompt ? (
        <div
          className="restaurants-utility-21"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setShowOwnerPrompt(false)
          }}
        >
          <section
            aria-labelledby="owner-prompt-title"
            aria-modal="true"
            className="restaurants-utility-22"
            role="dialog"
          >
            <div>
              <h2 id="owner-prompt-title" className="restaurants-utility-23">
                Are you a restaurant owner?
              </h2>
              <p className="restaurants-utility-24">
                Restaurant owners can register a restaurant and manage incoming orders.
              </p>
            </div>
            <div className="restaurants-utility-25">
              <button
                type="button"
                onClick={createOwnerAccount}
                className="restaurants-utility-26"
              >
                No, create an owner account
              </button>
              <button
                type="button"
                onClick={continueAsOwner}
                className="restaurants-utility-27"
              >
                Yes, continue
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowOwnerPrompt(false)}
              className="restaurants-utility-28"
            >
              Cancel
            </button>
          </section>
        </div>
      ) : null}
    </section>
  )
}

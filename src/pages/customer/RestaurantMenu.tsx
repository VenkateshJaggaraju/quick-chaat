import '../../styles/RestaurantMenu.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, errorMessage } from '../../api/client'
import { menuApi } from '../../api/menu'
import { ErrorNote, money } from '../../components/ui'
import { isMuttonBoneItem, menuItemImage } from '../../utils/menuItemImage'
import type { MenuItem, Restaurant } from '../../types'

export const RestaurantMenu = () => {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const restaurantId = Number(id)

  const restaurant = useQuery({
    queryKey: ['restaurant', id],
    queryFn: async () =>
      (await api.get<Restaurant>(`/api/restaurants/${id}`)).data,
  })

  const menu = useQuery({
    queryKey: ['menu-search', restaurantId, search, page],
    enabled: Number.isFinite(restaurantId) && restaurantId > 0,
    queryFn: () => menuApi.searchItems(restaurantId, search, page, 9),
  })

  const paginationStart = Math.floor(page / 3) * 3

  const addToCart = useMutation({
    mutationFn: (item: MenuItem) =>
      api.post('/api/cart/items', {
        restaurantId: Number(id),
        menuItemId: item.id,
        name: item.name,
        unitPrice: item.price,
        quantity: 1,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
      navigate('/cart')
    },
  })

  return (
    <div className="restaurantmenu-utility-1">
      <div>
        <h1 className="restaurantmenu-utility-2">{restaurant.data?.name}</h1>
        <p className="restaurantmenu-utility-3">{restaurant.data?.cuisine}</p>
      </div>

      <ErrorNote
        msg={
          addToCart.isError
            ? errorMessage(addToCart.error)
            : menu.isError
              ? errorMessage(menu.error)
              : undefined
        }
      />

      <label className="restaurantmenu-search">
        <span className="sr-only">Search menu items</span>
        <input
          type="search"
          placeholder="Search for menu items"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(0)
          }}
        />
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="restaurantmenu-search-icon">
          <circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="2.5" />
          <path d="m16 16 5 5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </label>

      {menu.isLoading ? <p>Loading menu items…</p> : null}
      {!menu.isLoading && menu.data?.content.length === 0 ? (
        <p className="restaurantmenu-empty">No menu items found.</p>
      ) : null}

      {menu.data && menu.data.content.length > 0 ? (
        <>
          <ul className="restaurantmenu-grid">
            {menu.data.content.map((item) => (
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
                  <button
                    className="btn"
                    disabled={
                      addToCart.isPending ||
                      restaurant.data?.open === false
                    }
                    onClick={() => addToCart.mutate(item)}
                  >
                    ADD
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {menu.data.totalPages > 1 ? (
            <nav className="restaurantmenu-pagination" aria-label="Menu pages">
              <button
                className="btn-ghost"
                disabled={page === 0 || menu.isFetching}
                onClick={() => setPage((current) => current - 1)}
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
                    aria-current={pageNumber === page ? 'page' : undefined}
                    disabled={menu.isFetching}
                    onClick={() => setPage(pageNumber)}
                  >
                    {pageNumber + 1}
                  </button>
                ))}
              </div>
              <button
                className="btn-ghost"
                disabled={page + 1 >= menu.data.totalPages || menu.isFetching}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      ) : null}
    </div>
  )
}

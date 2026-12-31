import { api } from '../../api/client'
import { menuApi } from '../../api/menu'
import { restaurantApi } from '../../api/restaurants'
import type { Cart, Order, Page } from '../../types'

// Never send these fields to the AI
const PRIVATE = /address|phone|email|owner|image|url|latitude|longitude/i

const clean = (record: object, hide = PRIVATE) =>
  Object.fromEntries(Object.entries(record).filter(([key]) => !hide.test(key)))

// A restaurant's address is public, so the bot can match areas like "Marathahalli"
const RESTAURANT_HIDDEN = /phone|email|owner|image|url|latitude|longitude/i

// Don't let a slow backend hold up the chat
const within = <T,>(work: Promise<T>, ms = 5000) =>
  Promise.race([
    work,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ])

export async function loadMenus() {
  const page = await within(restaurantApi.filter({}, 20))
  return Promise.all(
    page.content.map(async (restaurant) => {
      const items = await within(menuApi.listItems(restaurant.id)).catch(() => null)
      return {
        restaurant: clean(restaurant, RESTAURANT_HIDDEN),
        menu: items ? items.slice(0, 30).map((item) => clean(item)) : 'unavailable',
      }
    }),
  )
}

// The signed-in owner's own restaurants and full menus
export async function loadOwnRestaurants() {
  const mine = await within(restaurantApi.mine())
  return Promise.all(
    mine.map(async (restaurant) => {
      const items = await within(menuApi.listItems(restaurant.id)).catch(() => null)
      const reviews = await loadReviews(
        `/api/deliveries/reviews/restaurant/${restaurant.id}`,
        'restaurantRating',
      ).catch(() => 'unavailable')
      return {
        restaurant: clean(restaurant, RESTAURANT_HIDDEN),
        menu: items ? items.map((item) => clean(item)) : 'unavailable',
        reviews,
      }
    }),
  )
}

type RatingSummary = { average: number | null; count: number }
type Review = {
  partnerRating: number
  restaurantRating: number
  comment?: string | null
  createdAt: string
  products?: { name: string; quantity: number }[] | null
}

// base is ".../reviews/partner/me" or ".../reviews/restaurant/{id}"
async function loadReviews(base: string, rating: 'partnerRating' | 'restaurantRating') {
  const [summary, list] = await within(
    Promise.all([api.get<RatingSummary>(base), api.get<Review[]>(`${base}/reviews`)]),
  )
  const latest = [...list.data]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .slice(0, 10)
  return {
    averageRating: summary.data.average,
    ratingCount: summary.data.count,
    // Customer email is deliberately left out
    latestReviews: latest.map((r) => ({
      rating: r[rating],
      comment: r.comment,
      date: new Date(r.createdAt).toLocaleString(),
      products: r.products?.map((p) => `${p.quantity} x ${p.name}`),
    })),
  }
}

export const loadPartnerReviews = () =>
  loadReviews('/api/deliveries/reviews/partner/me', 'partnerRating')

export async function loadCart() {
  const { data } = await within(api.get<Cart>('/api/cart'))
  return {
    items: data.items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.unitPrice })),
    subtotal: data.subtotal,
  }
}

export async function loadOrders() {
  const { data } = await within(
    api.post<Page<Order>>('/api/orders/search', {}, { params: { page: 0, size: 5 } }),
  )
  return data.content.map((o) => ({
    orderId: String(o.id).slice(0, 8),
    status: o.status,
    total: o.total,
    placedAt: new Date(o.createdAt).toLocaleString(),
    items: o.items.map((i) => `${i.quantity} x ${i.name}`),
  }))
}

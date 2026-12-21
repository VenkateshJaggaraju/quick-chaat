import { api } from './client'
import type {
  NearbyRequest,
  Page,
  Restaurant,
  RestaurantRequest,
  RestaurantSearch,
} from '../types'

/**
 * One place for every restaurant-service endpoint (reached through the gateway).
 *
 * Who may call what (enforced by the backend):
 *  - create / update ........ RESTAURANT_OWNER, ADMIN
 *  - mine, setOpen .......... RESTAURANT_OWNER
 *  - review ................. ADMIN
 *  - filter, nearby, get .... any signed-in user (filter hides non-approved for non-admins)
 */
export const restaurantApi = {
  /** POST /api/restaurants — owners start as PENDING, admin-created are APPROVED. */
  create: async (body: RestaurantRequest) =>
    (await api.post<Restaurant>('/api/restaurants', body)).data,

  /** PUT /api/restaurants/{id} — owner of the restaurant or ADMIN. Null fields are ignored. */
  update: async (id: number, body: RestaurantRequest) =>
    (await api.put<Restaurant>(`/api/restaurants/${id}`, body)).data,

  /** GET /api/restaurants/{id} */
  get: async (id: number | string) =>
    (await api.get<Restaurant>(`/api/restaurants/${id}`)).data,

  /** GET /api/restaurants/owner/me — RESTAURANT_OWNER only, newest first. */
  mine: async () =>
    (await api.get<Restaurant[]>('/api/restaurants/owner/me')).data,

  /** POST /api/restaurants/filter — paged list; there is no GET list endpoint. */
  filter: async (search: RestaurantSearch = {}, size = 50) =>
    (
      await api.post<Page<Restaurant>>('/api/restaurants/filter', search, {
        params: { size },
      })
    ).data,

  /** POST /api/restaurants/nearby — sorted by distance, each result has distanceKm. */
  nearby: async (body: NearbyRequest) =>
    (await api.post<Restaurant[]>('/api/restaurants/nearby', body)).data,

  /** PATCH /api/restaurants/{id}/availability — 409 if opening while not approved. */
  setOpen: async (id: number, open: boolean) =>
    (await api.patch<Restaurant>(`/api/restaurants/${id}/availability`, { open }))
      .data,

  /** PATCH /api/restaurants/{id}/approval — ADMIN only. */
  review: async (id: number, approved: boolean, reason?: string) =>
    (
      await api.patch<Restaurant>(`/api/restaurants/${id}/approval`, {
        approved,
        reason: approved ? null : (reason ?? null),
      })
    ).data,
}

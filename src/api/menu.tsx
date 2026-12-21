import { api } from './client'
import type { Category, MenuItem, Page } from '../types'

export interface MenuItemRequest {
  name: string
  description: string
  price: number
  categoryId: number | null
  imageUrl: string
  quantity: number
  quantityUnit: QuantityUnit
}

export type QuantityUnit = 'serving' | 'piece' | 'g' | 'kg' | 'ml' | 'l'

export const menuApi = {
  /** POST /api/menu-items/search with Spring Data pagination parameters. */
  searchItems: async (
    restaurantId: number,
    q: string,
    page = 0,
    size = 9,
  ) =>
    (
      await api.post<Page<MenuItem>>(
        '/api/menu-items/search',
        { q: q.trim() || null, restaurantId },
        { params: { page, size } },
      )
    ).data,

  /** POST /api/restaurants/{restaurantId}/menu-items (menu-service). */
  addItem: async (restaurantId: number, body: MenuItemRequest) =>
    (
      await api.post<MenuItem>(
        `/api/restaurants/${restaurantId}/menu-items`,
        { ...body, quantityUnit: body.quantityUnit.toUpperCase() },
      )
    ).data,

  /** GET /api/restaurants/{restaurantId}/menu (menu-service). */
  listItems: async (restaurantId: number) =>
    (
      await api.get<MenuItem[]>(`/api/restaurants/${restaurantId}/menu`)
    ).data,

  /** GET /api/restaurants/{restaurantId}/categories (menu-service). */
  listCategories: async (restaurantId: number) =>
    (
      await api.get<Category[]>(
        `/api/restaurants/${restaurantId}/categories`,
      )
    ).data,

  /** POST /api/restaurants/{restaurantId}/categories (menu-service). */
  addCategory: async (restaurantId: number, name: string) =>
    (
      await api.post<Category>(
        `/api/restaurants/${restaurantId}/categories`,
        { name },
      )
    ).data,
}

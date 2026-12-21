import { api } from './client'
import type { Category, MenuItem } from '../types'

export interface MenuItemRequest {
  name: string
  description: string
  price: number
  categoryId: number | null
  imageUrl: string
  quantity: number
  quantityUnit: QuantityUnit
}

export type QuantityUnit = 'SERVING' | 'PIECE' | 'G' | 'KG' | 'ML' | 'L'

export const menuApi = {
  /** POST /api/restaurants/{restaurantId}/menu-items (menu-service). */
  addItem: async (restaurantId: number, body: MenuItemRequest) =>
    (
      await api.post<MenuItem>(
        `/api/restaurants/${restaurantId}/menu-items`,
        body,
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

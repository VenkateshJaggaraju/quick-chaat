import '../../styles/AdminOverview.css'
import { useQuery } from '@tanstack/react-query'
import { api } from '../../api/client'
import type { Page, User } from '../../types'

export const AdminOverview = () => {
  const totalUsers = useQuery({
    queryKey: ['stat-users'],
    queryFn: async () =>
      (
        await api.get<Page<User>>('/api/users', { params: { size: 1 } })
      ).data.totalElements,
  })

  const restaurantOwners = useQuery({
    queryKey: ['stat-owners'],
    queryFn: async () =>
      (
        await api.get<Page<User>>('/api/users', {
          params: { size: 1, role: 'RESTAURANT_OWNER' },
        })
      ).data.totalElements,
  })

  const deliveryPartners = useQuery({
    queryKey: ['stat-couriers'],
    queryFn: async () =>
      (
        await api.get<Page<User>>('/api/users', {
          params: { size: 1, role: 'DELIVERY_PARTNER' },
        })
      ).data.totalElements,
  })

  const Stat = ({ label, value }: { label: string; value?: number }) => (
    <div className="card">
      <p className="adminoverview-utility-1">{label}</p>
      <p className="adminoverview-utility-2">{value ?? '–'}</p>
    </div>
  )

  return (
    <div className="adminoverview-utility-3">
      <div className="adminoverview-utility-4">
        <Stat label="Users" value={totalUsers.data} />
        <Stat label="Restaurant owners" value={restaurantOwners.data} />
        <Stat label="Delivery partners" value={deliveryPartners.data} />
      </div>
      <p className="adminoverview-utility-1">
        Order, revenue and restaurant-approval analytics arrive in phase 2 with
        the restaurant service and an analytics read model.
      </p>
    </div>
  )
}

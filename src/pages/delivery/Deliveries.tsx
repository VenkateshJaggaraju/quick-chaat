import '../../styles/Deliveries.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { AxiosError } from 'axios'
import { api, errorMessage } from '../../api/client'
import { Empty, ErrorNote } from '../../components/ui'
import type { Delivery } from '../../types'

interface Partner {
  id: number
  vehicleType: string
  available: boolean
}

const ACTION: Record<string, { path: string; label: string } | undefined> = {
  ASSIGNED: { path: 'accept', label: 'Accept' },
  ACCEPTED: { path: 'pickup', label: 'Picked up' },
  PICKED_UP: { path: 'complete', label: 'Delivered' },
}

export const Deliveries = () => {
  const queryClient = useQueryClient()
  const [vehicle, setVehicle] = useState('BIKE')

  const partner = useQuery({
    queryKey: ['partner'],
    retry: false,
    queryFn: async () =>
      (await api.get<Partner>('/api/delivery-partners/me')).data,
  })

  const deliveries = useQuery({
    queryKey: ['deliveries'],
    enabled: !!partner.data,
    refetchInterval: 5000,
    queryFn: async () =>
      (await api.get<Delivery[]>('/api/delivery-partners/me/deliveries')).data,
  })

  const refreshPartner = () =>
    queryClient.invalidateQueries({ queryKey: ['partner'] })

  const registerPartner = useMutation({
    mutationFn: () =>
      api.post('/api/delivery-partners/register', { vehicleType: vehicle }),
    onSuccess: refreshPartner,
  })

  const toggleAvailability = useMutation({
    mutationFn: () =>
      api.patch('/api/delivery-partners/me/availability', {
        available: !partner.data!.available,
      }),
    onSuccess: () => {
      refreshPartner()
      queryClient.invalidateQueries({ queryKey: ['deliveries'] })
    },
  })

  const updateDelivery = useMutation({
    mutationFn: (action: { id: number; path: string }) =>
      api.post(`/api/deliveries/${action.id}/${action.path}`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['deliveries'] }),
  })

  const declineDelivery = useMutation({
    mutationFn: (id: number) => api.post(`/api/deliveries/${id}/cancel`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['deliveries'] }),
  })

  if ((partner.error as AxiosError | null)?.response?.status === 404) {
    const submit = (event: FormEvent) => {
      event.preventDefault()
      registerPartner.mutate()
    }

    return (
      <form onSubmit={submit} className="card deliveries-utility-1">
        <h2 className="deliveries-utility-2">Set up your delivery profile</h2>
        <select
          className="input"
          value={vehicle}
          onChange={(event) => setVehicle(event.target.value)}
          aria-label="Vehicle"
        >
          <option>BIKE</option>
          <option>SCOOTER</option>
          <option>BICYCLE</option>
        </select>
        <ErrorNote
          msg={
            registerPartner.isError
              ? errorMessage(registerPartner.error)
              : undefined
          }
        />
        <button className="btn">Continue</button>
      </form>
    )
  }

  if (!partner.data) return <p>Loading…</p>

  return (
    <div className="deliveries-utility-3">
      <div className="card deliveries-utility-4">
        <p className="deliveries-utility-5">
          {partner.data.available ? 'You are online' : 'You are offline'}
        </p>
        <button className="btn" onClick={() => toggleAvailability.mutate()}>
          {partner.data.available ? 'Go offline' : 'Go online'}
        </button>
      </div>

      {!deliveries.data?.length && (
        <Empty>No deliveries yet. Go online and requests will appear here.</Empty>
      )}

      {deliveries.data?.map((delivery) => {
        const action = ACTION[delivery.status]

        return (
          <div
            key={delivery.id}
            className="card deliveries-utility-6"
          >
            <div>
              <p className="deliveries-utility-5">
                Order {delivery.orderId.slice(0, 8)}
              </p>
              <p className="deliveries-utility-7">
                {delivery.pickupAddress} → {delivery.dropAddress}
              </p>
            </div>

            <div className="deliveries-utility-8">
              {action ? (
                <button
                  className="btn"
                  onClick={() =>
                    updateDelivery.mutate({
                      id: delivery.id,
                      path: action.path,
                    })
                  }
                >
                  {action.label}
                </button>
              ) : (
                <span className="deliveries-utility-7">
                  {delivery.status}
                </span>
              )}

              {['ASSIGNED', 'ACCEPTED'].includes(delivery.status) && (
                <button
                  className="btn-ghost"
                  onClick={() => declineDelivery.mutate(delivery.id)}
                >
                  Decline
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

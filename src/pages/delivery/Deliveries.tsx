import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import type { AxiosError } from 'axios'
import { api, errorMessage } from '../../api/client'
import { Empty } from '../../components/ui'
import type { Delivery } from '../../types'

interface Partner {
  id: number
  name?: string
  phone?: string
  vehicleType: string
  available: boolean
  latitude?: number | null
  longitude?: number | null
}

interface RatingSummary {
  average: number | null
  count: number
}

interface ProfileForm {
  name: string
  phone: string
  vehicleType: string
}

const NEXT_ACTION: Record<string, { path: string; label: string }> = {
  ASSIGNED: { path: 'accept', label: 'Accept delivery' },
  ACCEPTED: { path: 'pickup', label: 'Confirm pickup' },
  PICKED_UP: { path: 'complete', label: 'Mark delivered' },
}

const inputClass = 'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-100'

export const Deliveries = () => {
  const queryClient = useQueryClient()
  const [profile, setProfile] = useState<ProfileForm>({ name: '', phone: '', vehicleType: 'BIKE' })
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')

  const partner = useQuery({
    queryKey: ['partner'],
    retry: false,
    queryFn: async () => (await api.get<Partner>('/api/delivery-partners/me')).data,
  })

  const deliveries = useQuery({
    queryKey: ['deliveries'],
    enabled: !!partner.data,
    refetchInterval: (query) =>
      query.state.status === 'error' ? false : 5000,
    queryFn: async () => (await api.get<Delivery[]>('/api/delivery-partners/me/deliveries')).data,
  })

  const rating = useQuery({
    queryKey: ['partner-rating'],
    enabled: !!partner.data,
    refetchInterval: 15000,
    queryFn: async () => (await api.get<RatingSummary>('/api/deliveries/reviews/partner/me')).data,
  })

  const refreshPartner = () => queryClient.invalidateQueries({ queryKey: ['partner'] })
  const refreshDeliveries = () => queryClient.invalidateQueries({ queryKey: ['deliveries'] })

  const register = useMutation({
    mutationFn: () => api.post('/api/delivery-partners/register', profile),
    onSuccess: refreshPartner,
  })
  const updateProfile = useMutation({
    mutationFn: (input: ProfileForm) => api.put('/api/delivery-partners/me', input),
    onSuccess: refreshPartner,
  })
  const toggleAvailability = useMutation({
    mutationFn: () => api.patch('/api/delivery-partners/me/availability', { available: !partner.data!.available }),
    onSuccess: () => { refreshPartner(); refreshDeliveries() },
  })
  const updateLocation = useMutation({
    mutationFn: () => api.patch('/api/delivery-partners/me/location', { latitude: Number(latitude), longitude: Number(longitude) }),
    onSuccess: refreshPartner,
  })
  const updateDelivery = useMutation({
    mutationFn: (action: { id: number; path: string }) => api.post(`/api/deliveries/${action.id}/${action.path}`),
    onSuccess: refreshDeliveries,
  })
  const declineDelivery = useMutation({
    mutationFn: (id: number) => api.post(`/api/deliveries/${id}/cancel`),
    onSuccess: refreshDeliveries,
  })

  const partnerNotRegistered = (partner.error as AxiosError | null)?.response?.status === 404
  const beginRegistration = (event: FormEvent) => {
    event.preventDefault()
    register.mutate()
  }
  const beginProfileUpdate = (event: FormEvent) => {
    event.preventDefault()
    updateProfile.mutate({
      name: profile.name || partner.data?.name || '',
      phone: profile.phone || partner.data?.phone || '',
      vehicleType: profile.vehicleType || partner.data?.vehicleType || 'BIKE',
    })
  }
  const saveLocation = (event: FormEvent) => {
    event.preventDefault()
    if (latitude.trim() && longitude.trim()) updateLocation.mutate()
  }

  if (partner.isLoading) return <p className="py-8 text-center text-stone-500">Loading delivery profile…</p>

  if (partnerNotRegistered) {
    return (
      <form onSubmit={beginRegistration} className="mx-auto max-w-xl space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Delivery partner</p>
          <h1 className="mt-1 text-2xl font-bold text-stone-900">Set up your profile</h1>
          <p className="mt-2 text-sm text-stone-600">Add your contact and vehicle details to start receiving delivery assignments.</p>
        </div>
        <ProfileFields profile={profile} setProfile={setProfile} />
        {register.isError && <ErrorText message={errorMessage(register.error)} />}
        <button className="btn" disabled={register.isPending}>{register.isPending ? 'Saving…' : 'Register as partner'}</button>
      </form>
    )
  }

  if (partner.isError || !partner.data) return <ErrorText message={errorMessage(partner.error)} />

  const currentPartner = partner.data
  const activeCount = deliveries.data?.filter((item) => ['ASSIGNED', 'ACCEPTED', 'PICKED_UP'].includes(item.status)).length ?? 0

  return (
    <main className="mx-auto max-w-5xl space-y-6 pb-10">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">Delivery partner</p>
          <h1 className="mt-1 text-3xl font-bold text-stone-900">Delivery dashboard</h1>
          <p className="mt-2 text-stone-600">Manage your availability and delivery assignments.</p>
        </div>
        <button className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${currentPartner.available ? 'bg-stone-700 hover:bg-stone-800' : 'bg-emerald-700 hover:bg-emerald-800'}`} onClick={() => toggleAvailability.mutate()} disabled={toggleAvailability.isPending}>
          {toggleAvailability.isPending ? 'Updating…' : currentPartner.available ? 'Go offline' : 'Go online'}
        </button>
      </header>

      {(toggleAvailability.isError || updateDelivery.isError || declineDelivery.isError || updateLocation.isError || updateProfile.isError || rating.isError) && <ErrorText message={errorMessage(toggleAvailability.error ?? updateDelivery.error ?? declineDelivery.error ?? updateLocation.error ?? updateProfile.error ?? rating.error)} />}

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Availability" value={currentPartner.available ? 'Online' : 'Offline'} detail={currentPartner.available ? 'Ready for assignments' : 'Not receiving assignments'} />
        <Stat label="Active deliveries" value={String(activeCount)} detail="Assigned or in progress" />
        <Stat label="Partner rating" value={rating.data?.average == null ? '—' : `${rating.data.average.toFixed(1)} / 5`} detail={`${rating.data?.count ?? 0} customer ratings`} />
      </section>

      <section className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={beginProfileUpdate} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Partner profile</h2>
            <p className="text-sm text-stone-500">Update the details used for your delivery account.</p>
          </div>
          <ProfileFields profile={profile.name ? profile : { name: currentPartner.name ?? '', phone: currentPartner.phone ?? '', vehicleType: currentPartner.vehicleType }} setProfile={setProfile} />
          <button className="btn" disabled={updateProfile.isPending}>{updateProfile.isPending ? 'Saving…' : 'Save profile'}</button>
        </form>

        <form onSubmit={saveLocation} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-lg font-bold text-stone-900">Current location</h2>
            <p className="text-sm text-stone-500">Set coordinates so the system can assign nearby pickups.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-sm font-medium text-stone-700">Latitude<input className={inputClass} type="number" min="-90" max="90" step="any" required value={latitude} onChange={(event) => setLatitude(event.target.value)} placeholder={currentPartner.latitude?.toString() ?? 'e.g. 12.9716'} /></label>
            <label className="space-y-1 text-sm font-medium text-stone-700">Longitude<input className={inputClass} type="number" min="-180" max="180" step="any" required value={longitude} onChange={(event) => setLongitude(event.target.value)} placeholder={currentPartner.longitude?.toString() ?? 'e.g. 77.5946'} /></label>
          </div>
          <button className="btn" disabled={updateLocation.isPending}>{updateLocation.isPending ? 'Updating…' : 'Update location'}</button>
        </form>
      </section>

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-4">
          <div><h2 className="text-xl font-bold text-stone-900">My deliveries</h2><p className="text-sm text-stone-500">New assignments refresh automatically.</p></div>
          <button className="btn-ghost" onClick={() => refreshDeliveries()}>Refresh</button>
        </div>
        {deliveries.isLoading && <p className="py-6 text-center text-stone-500">Loading deliveries…</p>}
        {deliveries.isError && <ErrorText message={errorMessage(deliveries.error)} />}
        {deliveries.data?.length === 0 && <Empty>No deliveries yet. Go online and assignments will appear here.</Empty>}
        <div className="space-y-3">
          {deliveries.data?.map((delivery) => <DeliveryCard key={delivery.id} delivery={delivery} onAction={(path) => updateDelivery.mutate({ id: delivery.id, path })} onDecline={() => declineDelivery.mutate(delivery.id)} />)}
        </div>
      </section>
    </main>
  )
}

function ProfileFields({ profile, setProfile }: { profile: ProfileForm; setProfile: (value: ProfileForm) => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="space-y-1 text-sm font-medium text-stone-700">Name<input className={inputClass} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} placeholder="Your name" /></label>
      <label className="space-y-1 text-sm font-medium text-stone-700">Phone<input className={inputClass} value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="Phone number" /></label>
      <label className="space-y-1 text-sm font-medium text-stone-700 sm:col-span-2">Vehicle type<select className={inputClass} value={profile.vehicleType} onChange={(event) => setProfile({ ...profile, vehicleType: event.target.value })}><option value="BIKE">Bike</option><option value="SCOOTER">Scooter</option><option value="BICYCLE">Bicycle</option><option value="CAR">Car</option></select></label>
    </div>
  )
}

function DeliveryCard({ delivery, onAction, onDecline }: { delivery: Delivery; onAction: (path: string) => void; onDecline: () => void }) {
  const [showTracking, setShowTracking] = useState(false)
  const tracking = useQuery({
    queryKey: ['delivery-tracking', delivery.id],
    enabled: showTracking,
    refetchInterval: showTracking ? 10000 : false,
    queryFn: async () => (await api.get<{ status: string; partnerLatitude?: number; partnerLongitude?: number; locationUpdatedAt?: string }>(`/api/deliveries/${delivery.id}/tracking`)).data,
  })
  const next = NEXT_ACTION[delivery.status]

  return (
    <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2"><h3 className="font-bold text-stone-900">Order {delivery.orderId.slice(0, 8)}</h3><span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-800">{delivery.status.replaceAll('_', ' ')}</span></div>
          <p className="text-sm text-stone-600"><span className="font-semibold text-stone-700">Pickup:</span> {delivery.pickupAddress || 'Address unavailable'}</p>
          <p className="text-sm text-stone-600"><span className="font-semibold text-stone-700">Drop-off:</span> {delivery.dropAddress || 'Address unavailable'}</p>
          {delivery.createdAt && <p className="text-xs text-stone-500">Created {new Date(delivery.createdAt).toLocaleString()}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => setShowTracking((shown) => !shown)}>{showTracking ? 'Hide tracking' : 'View tracking'}</button>
          {next && <button className="btn" onClick={() => onAction(next.path)}>{next.label}</button>}
          {['ASSIGNED', 'ACCEPTED'].includes(delivery.status) && <button className="btn-ghost text-red-700" onClick={onDecline}>Decline</button>}
        </div>
      </div>
      {showTracking && <div className="mt-4 rounded-xl bg-stone-50 p-3 text-sm text-stone-700">{tracking.isLoading ? 'Loading tracking…' : tracking.isError ? errorMessage(tracking.error) : tracking.data ? <p>Status: {tracking.data.status.replaceAll('_', ' ')}{tracking.data.partnerLatitude != null && tracking.data.partnerLongitude != null ? ` · Partner location ${tracking.data.partnerLatitude.toFixed(5)}, ${tracking.data.partnerLongitude.toFixed(5)}` : ' · Location not shared yet'}{tracking.data.locationUpdatedAt ? ` · Updated ${new Date(tracking.data.locationUpdatedAt).toLocaleTimeString()}` : ''}</p> : 'Tracking unavailable.'}</div>}
    </article>
  )
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><p className="text-sm font-medium text-stone-500">{label}</p><p className="mt-2 text-2xl font-bold text-stone-900">{value}</p><p className="mt-1 text-xs text-stone-500">{detail}</p></div>
}

function ErrorText({ message }: { message: string }) {
  return <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{message}</p>
}

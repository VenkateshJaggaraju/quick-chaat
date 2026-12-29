import { useQuery } from '@tanstack/react-query'
import { api, errorMessage } from '../api/client'
import { restaurantApi } from '../api/restaurants'
import { useAuth } from '../auth/AuthContext'
import { Empty } from '../components/ui'

interface CustomerReview {
  deliveryId: number
  customerEmail?: string
  products?: { menuItemId: number; name: string; quantity: number }[] | null
  partnerRating: number
  restaurantRating: number
  comment?: string | null
  createdAt: string
}

interface RatingSummary {
  average: number | null
  count: number
}

export const Reviews = () => {
  const { user } = useAuth()
  const isPartner = user?.role === 'DELIVERY_PARTNER'
  const isOwner = user?.role === 'RESTAURANT_OWNER'

  const restaurants = useQuery({
    queryKey: ['my-restaurants'],
    enabled: isOwner,
    queryFn: restaurantApi.mine,
  })
  const restaurant = restaurants.data?.[0]

  const summary = useQuery({
    queryKey: ['reviews-summary', user?.role, restaurant?.id],
    enabled: isPartner || !!restaurant,
    refetchInterval: 15000,
    queryFn: async () =>
      isPartner
        ? (await api.get<RatingSummary>('/api/deliveries/reviews/partner/me')).data
        : (await api.get<RatingSummary>(`/api/deliveries/reviews/restaurant/${restaurant!.id}`)).data,
  })

  const reviews = useQuery({
    queryKey: ['customer-reviews', user?.role, restaurant?.id],
    enabled: isPartner || !!restaurant,
    refetchInterval: 15000,
    queryFn: async () =>
      isPartner
        ? (await api.get<CustomerReview[]>('/api/deliveries/reviews/partner/me/reviews')).data
        : (await api.get<CustomerReview[]>(`/api/deliveries/reviews/restaurant/${restaurant!.id}/reviews`)).data,
  })

  const error = restaurants.isError
    ? errorMessage(restaurants.error)
    : summary.isError
      ? errorMessage(summary.error)
      : reviews.isError
        ? errorMessage(reviews.error)
        : undefined

  return (
    <main className="mx-auto max-w-4xl space-y-5 pb-10">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-orange-700">
          {isPartner ? 'Delivery partner' : 'Restaurant'}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-stone-900">Customer reviews</h1>
        <p className="mt-2 text-stone-600">
          {isPartner ? 'Reviews customers have left for your deliveries.' : 'Reviews customers have left for your restaurant.'}
        </p>
      </header>

      {restaurants.isLoading && <p className="py-6 text-stone-500">Loading restaurant…</p>}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {isOwner && restaurants.data?.length === 0 && <Empty>No restaurant is set up for this account yet.</Empty>}

      {(isPartner || restaurant) && (
        <>
          <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-stone-500">Average rating</p>
            <p className="mt-1 text-2xl font-bold text-stone-900">
              {summary.data?.average == null ? '—' : `${summary.data.average.toFixed(1)} / 5`}
            </p>
            <p className="mt-1 text-xs text-stone-500">{summary.data?.count ?? 0} customer ratings</p>
          </section>

          <section className="space-y-3">
            {reviews.isLoading && <p className="py-5 text-center text-stone-500">Loading reviews…</p>}
            {reviews.data?.length === 0 && <Empty>No customer reviews yet.</Empty>}
            {reviews.data?.map((review) => {
              const rating = isPartner ? review.partnerRating : review.restaurantRating
              return (
                <article key={review.deliveryId} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-stone-900">Delivery #{review.deliveryId}</p>
                    <p className="text-sm font-semibold text-orange-700" aria-label={`${rating} out of 5 stars`}>
                      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
                      <span className="ml-2 text-stone-600">{rating}/5</span>
                    </p>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">{new Date(review.createdAt).toLocaleString()}</p>
                  <p className="mt-3 text-sm text-stone-700">
                    <span className="font-semibold">Customer:</span>{' '}
                    {review.customerEmail || 'Customer email unavailable.'}
                  </p>
                  <p className="mt-1 text-sm text-stone-700">
                    <span className="font-semibold">Products:</span>{' '}
                    {review.products?.map((product) => `${product.quantity}× ${product.name}`).join(', ') || 'Product details unavailable.'}
                  </p>
                  <p className="mt-3 text-sm text-stone-700">{review.comment?.trim() || 'No comment left.'}</p>
                </article>
              )
            })}
          </section>
        </>
      )}
    </main>
  )
}

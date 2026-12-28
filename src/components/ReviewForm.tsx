import '../styles/ReviewForm.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { api, errorMessage } from '../api/client'
import { ErrorNote } from './ui'

interface Review {
  partnerRating: number
  restaurantRating: number
  comment?: string
}

const Stars = ({ label, value, onChange }: {
  label: string
  value: number
  onChange: (value: number) => void
}) => (
  <div className="review-row">
    <span>{label}</span>
    <div role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          className={star <= value ? 'review-star review-star--on' : 'review-star'}
          onClick={() => onChange(star)}
          aria-label={`${star} out of 5`}
          aria-pressed={star === value}
        >
          ★
        </button>
      ))}
    </div>
  </div>
)

export const ReviewForm = ({ orderId }: { orderId: string }) => {
  const queryClient = useQueryClient()
  const [partnerRating, setPartnerRating] = useState(0)
  const [restaurantRating, setRestaurantRating] = useState(0)
  const [comment, setComment] = useState('')
  const url = `/api/deliveries/order/${orderId}/review`

  const review = useQuery({
    queryKey: ['review', orderId],
    // The delivery and order services update separately, so retry briefly.
    retry: 3,
    queryFn: async () => (await api.get<Review | ''>(url)).data,
  })

  const submit = useMutation({
    mutationFn: () =>
      api.post(url, {
        partnerRating,
        restaurantRating,
        comment: comment.trim() || undefined,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['review', orderId] }),
  })

  if (review.isError) return <ErrorNote msg={errorMessage(review.error)} />
  if (review.data === undefined) return null

  if (review.data) {
    return (
      <p className="card review-done">
        Thanks for rating. Delivery {review.data.partnerRating}/5, restaurant{' '}
        {review.data.restaurantRating}/5.
      </p>
    )
  }

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    submit.mutate()
  }

  return (
    <form onSubmit={onSubmit} className="card review-form">
      <p className="review-title">Rate your order</p>
      <Stars label="Delivery partner" value={partnerRating} onChange={setPartnerRating} />
      <Stars label="Restaurant" value={restaurantRating} onChange={setRestaurantRating} />
      <textarea
        className="input review-comment"
        value={comment}
        maxLength={500}
        onChange={(event) => setComment(event.target.value)}
        placeholder="Comment (optional)"
        aria-label="Comment"
      />
      <ErrorNote msg={submit.isError ? errorMessage(submit.error) : undefined} />
      <button className="btn" disabled={!partnerRating || !restaurantRating || submit.isPending}>
        Submit rating
      </button>
    </form>
  )
}
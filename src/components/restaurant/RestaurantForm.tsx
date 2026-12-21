import { useId, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { ErrorNote } from '../ui'
import type { Restaurant, RestaurantRequest } from '../../types'

interface Values {
  name: string
  cuisine: string
  address: string
  latitude: string
  longitude: string
  imageUrl: string
  ownerId: string
}

type FieldErrors = Partial<Record<keyof Values, string>>

const inputClass =
  'w-full rounded-lg border border-stone-600 bg-[#1a1a19] px-3.5 py-2.5 text-sm text-white placeholder:text-stone-500 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/30 aria-[invalid=true]:border-red-400'

const fromRestaurant = (restaurant?: Restaurant | null): Values => ({
  name: restaurant?.name ?? '',
  cuisine: restaurant?.cuisine ?? '',
  address: restaurant?.address ?? '',
  latitude: restaurant?.latitude != null ? String(restaurant.latitude) : '',
  longitude: restaurant?.longitude != null ? String(restaurant.longitude) : '',
  imageUrl: restaurant?.imageUrl ?? '',
  ownerId: '',
})

const isHttpUrl = (value: string) => {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

// Limits mirror the restaurants table: name 150, cuisine 80, address 300, image 500.
function validate(values: Values, showOwnerId: boolean): FieldErrors {
  const errors: FieldErrors = {}
  const name = values.name.trim()
  const address = values.address.trim()
  const lat = values.latitude.trim()
  const lng = values.longitude.trim()
  const image = values.imageUrl.trim()

  if (!name) errors.name = 'Enter the restaurant name.'
  else if (name.length > 150) errors.name = 'Keep the name under 150 characters.'

  if (values.cuisine.trim().length > 80) {
    errors.cuisine = 'Keep the cuisine under 80 characters.'
  }

  if (!address) errors.address = 'Enter the restaurant address.'
  else if (address.length > 300) {
    errors.address = 'Keep the address under 300 characters.'
  }

  if ((lat === '') !== (lng === '')) {
    errors[lat === '' ? 'latitude' : 'longitude'] =
      'Enter both latitude and longitude, or leave both empty.'
  }
  if (lat !== '') {
    const n = Number(lat)
    if (!Number.isFinite(n) || n < -90 || n > 90) {
      errors.latitude = 'Latitude must be a number from -90 to 90.'
    }
  }
  if (lng !== '') {
    const n = Number(lng)
    if (!Number.isFinite(n) || n < -180 || n > 180) {
      errors.longitude = 'Longitude must be a number from -180 to 180.'
    }
  }

  if (image && !isHttpUrl(image)) {
    errors.imageUrl = 'Enter a full link starting with http:// or https://.'
  } else if (image.length > 500) {
    errors.imageUrl = 'Keep the image link under 500 characters.'
  }

  if (showOwnerId && values.ownerId.trim() && !/^\d+$/.test(values.ownerId.trim())) {
    errors.ownerId = 'Owner ID must be a whole number.'
  }

  return errors
}

function toRequest(
  values: Values,
  editing: boolean,
  showOwnerId: boolean,
): RestaurantRequest {
  const cuisine = values.cuisine.trim()
  const imageUrl = values.imageUrl.trim()
  const lat = values.latitude.trim()
  const lng = values.longitude.trim()
  const ownerId = values.ownerId.trim()

  return {
    name: values.name.trim(),
    address: values.address.trim(),
    // The server ignores nulls on update, so send '' to clear a text field when editing.
    cuisine: cuisine || (editing ? '' : null),
    imageUrl: imageUrl || (editing ? '' : null),
    latitude: lat === '' ? null : Number(lat),
    longitude: lng === '' ? null : Number(lng),
    ownerId: showOwnerId && ownerId ? Number(ownerId) : null,
  }
}

interface FieldProps {
  label: string
  hint?: string
  error?: string
  optional?: boolean
  children: (props: {
    id: string
    'aria-invalid': boolean
    'aria-describedby'?: string
  }) => ReactNode
}

function Field({ label, hint, error, optional, children }: FieldProps) {
  const id = useId()
  const noteId = `${id}-note`
  const note = error ?? hint

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-stone-200">
        {label}
        {optional ? <span className="ml-1.5 font-normal text-stone-500">optional</span> : null}
      </label>
      {children({
        id,
        'aria-invalid': !!error,
        'aria-describedby': note ? noteId : undefined,
      })}
      {note ? (
        <p
          id={noteId}
          className={`mt-1.5 text-xs ${error ? 'text-red-300' : 'text-stone-400'}`}
        >
          {note}
        </p>
      ) : null}
    </div>
  )
}

interface RestaurantFormProps {
  /** When set, the form edits this restaurant instead of creating one. */
  initial?: Restaurant | null
  /** Admins can name the owner; owners always own what they create. */
  showOwnerId?: boolean
  submitting?: boolean
  error?: string
  submitLabel?: string
  onSubmit: (request: RestaurantRequest) => void
  onCancel?: () => void
}

export default function RestaurantForm({
  initial,
  showOwnerId = false,
  submitting = false,
  error,
  submitLabel = 'Add restaurant',
  onSubmit,
  onCancel,
}: RestaurantFormProps) {
  const editing = !!initial
  const [values, setValues] = useState<Values>(() => fromRestaurant(initial))
  const [errors, setErrors] = useState<FieldErrors>({})
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState('')
  const [brokenImage, setBrokenImage] = useState('')

  const set = (key: keyof Values) => (
    event: { target: { value: string } },
  ) => {
    setValues((current) => ({ ...current, [key]: event.target.value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const useMyLocation = () => {
    if (!('geolocation' in navigator)) {
      setLocationError('This browser cannot share your location. Enter the coordinates instead.')
      return
    }

    setLocating(true)
    setLocationError('')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setValues((current) => ({
          ...current,
          latitude: coords.latitude.toFixed(6),
          longitude: coords.longitude.toFixed(6),
        }))
        setErrors((current) => ({ ...current, latitude: undefined, longitude: undefined }))
        setLocating(false)
      },
      () => {
        setLocationError('Could not read your location. Allow location access or enter the coordinates.')
        setLocating(false)
      },
      { timeout: 10000 },
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const found = validate(values, showOwnerId)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    onSubmit(toRequest(values, editing, showOwnerId))
  }

  const imageUrl = values.imageUrl.trim()
  const showPreview = isHttpUrl(imageUrl) && brokenImage !== imageUrl

  return (
    <form
      onSubmit={submit}
      noValidate
      className="space-y-6 rounded-xl border border-stone-700 bg-[#111] p-6"
    >
      <fieldset className="space-y-4">
        <legend className="mb-1 text-base font-semibold text-white">Restaurant details</legend>

        <Field label="Restaurant name" error={errors.name}>
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={values.name}
              onChange={set('name')}
              placeholder="e.g. Sri Krishna Chaat House"
              maxLength={150}
              autoComplete="organization"
            />
          )}
        </Field>

        <Field
          label="Cuisine"
          optional
          error={errors.cuisine}
          hint="Shown to customers on the restaurant card."
        >
          {(props) => (
            <input
              {...props}
              className={inputClass}
              value={values.cuisine}
              onChange={set('cuisine')}
              placeholder="e.g. South Indian, street food"
              maxLength={80}
            />
          )}
        </Field>

        <Field label="Address" error={errors.address}>
          {(props) => (
            <textarea
              {...props}
              className={`${inputClass} resize-y`}
              rows={2}
              value={values.address}
              onChange={set('address')}
              placeholder="Street, area, city, PIN code"
              maxLength={300}
              autoComplete="street-address"
            />
          )}
        </Field>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-1 text-base font-semibold text-white">Map location</legend>
        <p className="text-sm text-stone-400">
          Add coordinates so customers nearby can find you. Delivery pickup also uses them.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Latitude" optional error={errors.latitude}>
            {(props) => (
              <input
                {...props}
                className={inputClass}
                value={values.latitude}
                onChange={set('latitude')}
                inputMode="decimal"
                placeholder="12.971599"
              />
            )}
          </Field>
          <Field label="Longitude" optional error={errors.longitude}>
            {(props) => (
              <input
                {...props}
                className={inputClass}
                value={values.longitude}
                onChange={set('longitude')}
                inputMode="decimal"
                placeholder="77.594566"
              />
            )}
          </Field>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={useMyLocation}
            disabled={locating}
            className="rounded-lg border border-stone-600 px-3.5 py-2 text-sm font-medium text-stone-100 hover:border-orange-500 hover:text-white disabled:cursor-wait disabled:opacity-60"
          >
            {locating ? 'Finding your location…' : 'Use my current location'}
          </button>
          {locationError ? (
            <p role="alert" className="text-xs text-red-300">
              {locationError}
            </p>
          ) : null}
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="mb-1 text-base font-semibold text-white">Photo</legend>

        <Field
          label="Image link"
          optional
          error={errors.imageUrl}
          hint="Paste a link to a photo of your restaurant."
        >
          {(props) => (
            <input
              {...props}
              type="url"
              className={inputClass}
              value={values.imageUrl}
              onChange={set('imageUrl')}
              placeholder="https://…"
              maxLength={500}
            />
          )}
        </Field>

        {showPreview ? (
          <img
            src={imageUrl}
            alt="Preview of the restaurant"
            onError={() => setBrokenImage(imageUrl)}
            className="h-40 w-full rounded-lg border border-stone-700 object-cover sm:w-72"
          />
        ) : null}
        {isHttpUrl(imageUrl) && brokenImage === imageUrl ? (
          <p role="alert" className="text-xs text-red-300">
            This link did not load as an image. Check the link or use another one.
          </p>
        ) : null}
      </fieldset>

      {showOwnerId ? (
        <fieldset className="space-y-4">
          <legend className="mb-1 text-base font-semibold text-white">Owner</legend>
          <Field
            label="Owner user ID"
            optional
            error={errors.ownerId}
            hint="Leave empty to make this restaurant yours. Admin-created restaurants are approved automatically."
          >
            {(props) => (
              <input
                {...props}
                className={`${inputClass} sm:max-w-44`}
                value={values.ownerId}
                onChange={set('ownerId')}
                inputMode="numeric"
                placeholder="e.g. 12"
              />
            )}
          </Field>
        </fieldset>
      ) : null}

      <ErrorNote msg={error} />

      <div className="flex flex-wrap items-center gap-3 border-t border-stone-800 pt-5">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Saving…' : submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-stone-600 px-4 py-2.5 text-sm font-medium text-stone-200 hover:bg-stone-800"
          >
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  )
}



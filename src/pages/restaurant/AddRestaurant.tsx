import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { errorMessage } from '../../api/client'
import { restaurantApi } from '../../api/restaurants'
import { useAuth } from '../../auth/AuthContext'
import RestaurantForm from '../../components/restaurant/RestaurantForm'
import { ErrorNote } from '../../components/ui'
import type { Approval, Restaurant, RestaurantRequest } from '../../types'

const APPROVAL_TONE: Record<Approval, string> = {
  PENDING: 'bg-amber-500/15 text-amber-300',
  APPROVED: 'bg-green-500/15 text-green-300',
  REJECTED: 'bg-red-500/15 text-red-300',
}

const APPROVAL_LABEL: Record<Approval, string> = {
  PENDING: 'Waiting for approval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
}

/**
 * Add (and edit) restaurants. Shared by owners (/restaurant/new) and admins
 * (/admin/restaurants/new). The backend decides what each role may do:
 * owner-created restaurants start as PENDING, admin-created ones are approved.
 */
export default function AddRestaurant() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'
  const queryClient = useQueryClient()

  const [editing, setEditing] = useState<Restaurant | null>(null)
  const [notice, setNotice] = useState('')
  const [formVersion, setFormVersion] = useState(0)

  // GET /api/restaurants/owner/me is owner-only, so admins skip it.
  const mine = useQuery({
    queryKey: ['my-restaurants'],
    enabled: !isAdmin,
    queryFn: restaurantApi.mine,
  })

  const refreshLists = () => {
    queryClient.invalidateQueries({ queryKey: ['my-restaurants'] })
    queryClient.invalidateQueries({ queryKey: ['restaurants'] })
    queryClient.invalidateQueries({ queryKey: ['admin-restaurants'] })
  }

  const save = useMutation({
    mutationFn: (request: RestaurantRequest) =>
      editing
        ? restaurantApi.update(editing.id, request)
        : restaurantApi.create(request),
    onSuccess: (saved) => {
      setNotice(
        editing
          ? `Saved changes to ${saved.name}.`
          : saved.approvalStatus === 'APPROVED'
            ? `${saved.name} was added and approved.`
            : `${saved.name} was submitted. Customers will see it once an admin approves it.`,
      )
      setEditing(null)
      setFormVersion((version) => version + 1)
      refreshLists()
    },
  })

  const toggleOpen = useMutation({
    mutationFn: (restaurant: Restaurant) =>
      restaurantApi.setOpen(restaurant.id, !restaurant.open),
    onSuccess: refreshLists,
  })

  const startEditing = (restaurant: Restaurant) => {
    save.reset()
    setNotice('')
    setEditing(restaurant)
    window.scrollTo({ top: 0 })
  }

  const stopEditing = () => {
    save.reset()
    setEditing(null)
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white">
          {editing ? `Edit ${editing.name}` : 'Add restaurant'}
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-stone-400">
          {isAdmin
            ? 'Restaurants you add are approved straight away.'
            : 'An admin reviews every new restaurant before customers can see it.'}
        </p>
      </header>

      {notice ? (
        <p
          role="status"
          className="rounded-lg border border-green-800 bg-green-950/60 px-4 py-3 text-sm text-green-200"
        >
          {notice}
        </p>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <RestaurantForm
          key={editing ? `edit-${editing.id}` : `new-${formVersion}`}
          initial={editing}
          showOwnerId={isAdmin && !editing}
          submitting={save.isPending}
          error={save.isError ? errorMessage(save.error) : undefined}
          submitLabel={editing ? 'Save changes' : 'Add restaurant'}
          onSubmit={(request) => {
            setNotice('')
            save.mutate(request)
          }}
          onCancel={editing ? stopEditing : undefined}
        />

        <aside className="space-y-3">
          {isAdmin ? (
            <div className="rounded-xl border border-stone-700 bg-[#111] p-5">
              <h2 className="text-base font-semibold text-white">Existing restaurants</h2>
              <p className="mt-1 text-sm text-stone-400">
                Review, approve or reject restaurants submitted by owners.
              </p>
              <Link
                to="/admin/restaurants"
                className="mt-4 inline-flex rounded-lg border border-stone-600 px-3.5 py-2 text-sm font-medium text-stone-100 hover:border-orange-500"
              >
                Open approvals
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-base font-semibold text-white">Your restaurants</h2>

              <ErrorNote
                msg={
                  mine.isError
                    ? errorMessage(mine.error)
                    : toggleOpen.isError
                      ? errorMessage(toggleOpen.error)
                      : undefined
                }
              />

              {mine.isLoading ? (
                <p className="text-sm text-stone-400">Loading your restaurants…</p>
              ) : null}

              {mine.isSuccess && mine.data.length === 0 ? (
                <p className="rounded-xl border border-dashed border-stone-700 p-5 text-sm text-stone-400">
                  You have not added a restaurant yet. Fill in the form to add your first one.
                </p>
              ) : null}

              <ul className="space-y-3">
                {mine.data?.map((restaurant) => {
                  const approved = restaurant.approvalStatus === 'APPROVED'
                  const beingEdited = editing?.id === restaurant.id

                  return (
                    <li
                      key={restaurant.id}
                      className={`rounded-xl border bg-[#111] p-4 ${
                        beingEdited ? 'border-orange-500' : 'border-stone-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{restaurant.name}</p>
                          {restaurant.cuisine ? (
                            <p className="truncate text-sm text-stone-400">{restaurant.cuisine}</p>
                          ) : null}
                          {restaurant.address ? (
                            <p className="mt-0.5 line-clamp-2 text-sm text-stone-500">
                              {restaurant.address}
                            </p>
                          ) : null}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            APPROVAL_TONE[restaurant.approvalStatus]
                          }`}
                        >
                          {APPROVAL_LABEL[restaurant.approvalStatus]}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEditing(restaurant)}
                          className="rounded-lg border border-stone-600 px-3 py-1.5 text-sm text-stone-100 hover:bg-stone-800"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleOpen.mutate(restaurant)}
                          disabled={!approved || toggleOpen.isPending}
                          title={approved ? undefined : 'You can open the restaurant once it is approved'}
                          className="rounded-lg border border-stone-600 px-3 py-1.5 text-sm text-stone-100 hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {restaurant.open ? 'Close restaurant' : 'Open restaurant'}
                        </button>
                        <span
                          className={`ml-auto text-sm ${
                            restaurant.open ? 'text-orange-400' : 'text-stone-500'
                          }`}
                        >
                          {restaurant.open ? 'Open now' : 'Closed'}
                        </span>
                      </div>
                    </li>
                  )
                })}
              </ul>

              {mine.data && mine.data.length > 0 ? (
                <Link
                  to="/restaurant/menu"
                  className="inline-flex text-sm font-medium text-orange-400 hover:text-orange-300"
                >
                  Manage your menu
                </Link>
              ) : null}
            </>
          )}
        </aside>
      </div>
    </section>
  )
}

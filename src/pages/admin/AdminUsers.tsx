import '../../styles/AdminUsers.css'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api } from '../../api/client'
import type { Page, Role, User } from '../../types'

export const AdminUsers = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [page, setPage] = useState(0)

  const users = useQuery({
    queryKey: ['users', search, role, page],
    queryFn: async () =>
      (
        await api.get<Page<User>>('/api/users', {
          params: {
            q: search || undefined,
            role: role || undefined,
            page,
            size: 15,
          },
        })
      ).data,
  })

  const toggleUserStatus = useMutation({
    mutationFn: (user: User) =>
      api.patch(`/api/users/${user.id}/status`, {
        active: !user.active,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })

  return (
    <div className="adminusers-utility-1">
      <div className="adminusers-utility-2">
        <input
          className="input adminusers-utility-3"
          placeholder="Search name or email"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(0)
          }}
        />
        <select
          className="input adminusers-utility-4"
          value={role}
          onChange={(event) => {
            setRole(event.target.value as Role | '')
            setPage(0)
          }}
          aria-label="Role"
        >
          <option value="">All roles</option>
          <option>CUSTOMER</option>
          <option>RESTAURANT_OWNER</option>
          <option>DELIVERY_PARTNER</option>
          <option>ADMIN</option>
        </select>
      </div>

      <div className="adminusers-utility-5">
        <table className="adminusers-utility-6">
          <thead className="adminusers-utility-7">
            <tr>
              <th className="adminusers-utility-8">Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.data?.content.map((user) => (
              <tr key={user.id} className="adminusers-utility-9">
                <td className="adminusers-utility-8">{user.fullName}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>{user.active ? 'Active' : 'Deactivated'}</td>
                <td className="adminusers-utility-10">
                  {user.role !== 'ADMIN' && (
                    <button
                      className="btn-ghost"
                      onClick={() => toggleUserStatus.mutate(user)}
                    >
                      {user.active ? 'Deactivate' : 'Activate'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {users.data && (
        <div className="adminusers-utility-11">
          <button
            className="btn-ghost"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>
            Page {page + 1} of {Math.max(users.data.totalPages, 1)}
          </span>
          <button
            className="btn-ghost"
            disabled={page + 1 >= users.data.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

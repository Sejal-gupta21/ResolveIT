import { useState } from 'react'

import { Badge } from '../../components/common/Badge'
import { Loader } from '../../components/common/Loader'
import { Pagination } from '../../components/common/Pagination'
import { Select } from '../../components/common/Select'
import {
  useGetUsersQuery,
  useUpdateUserRoleMutation,
  useUpdateUserStatusMutation,
} from '../../features/admin/adminApi'

export function UsersPage() {
  const [page, setPage] = useState(1)
  const [role, setRole] = useState('')
  const [search, setSearch] = useState('')
  const { data, isLoading } = useGetUsersQuery({
    page,
    limit: 20,
    role: role || undefined,
    search: search || undefined,
  })
  const [updateUserStatus] = useUpdateUserStatusMutation()
  const [updateUserRole] = useUpdateUserRoleMutation()

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Administration</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Users</h2>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_180px]">
        <input
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1) }}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-indigo-500"
          placeholder="Search name or email..."
        />
        <Select
          value={role}
          aria-label="Filter users by role"
          onChange={(event) => { setRole(event.target.value); setPage(1) }}
        >
          <option value="">All roles</option>
          <option value="CUSTOMER">Customer</option>
          <option value="AGENT">Agent</option>
          <option value="ADMIN">Admin</option>
        </Select>
      </div>

      {isLoading && <Loader label="Loading users..." />}
      {data && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">User</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.users.map((user) => (
                <tr key={user.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{user.name}</p>
                    <p className="mt-1 text-slate-500">{user.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={user.role}
                      onChange={(event) =>
                        updateUserRole({
                          id: user.id,
                          role: event.target.value as 'CUSTOMER' | 'AGENT' | 'ADMIN',
                        })
                      }
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
                    >
                      <option value="CUSTOMER">Customer</option>
                      <option value="AGENT">Agent</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={user.isActive ? 'green' : 'red'}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      onClick={() => updateUserStatus({ id: user.id, isActive: !user.isActive })}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      {user.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data?.data.pagination && (
        <Pagination
          page={data.data.pagination.page}
          totalPages={data.data.pagination.totalPages}
          onPageChange={setPage}
        />
      )}
    </div>
  )
}

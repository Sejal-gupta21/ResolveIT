import { useState, type FormEvent } from 'react'

import { Badge } from '../../components/common/Badge'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { Loader } from '../../components/common/Loader'
import {
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useGetManageCategoriesQuery,
  useUpdateCategoryMutation,
} from '../../features/admin/adminApi'

export function CategoriesPage() {
  const { data, isLoading } = useGetManageCategoriesQuery()
  const [createCategory, { isLoading: creating }] = useCreateCategoryMutation()
  const [updateCategory] = useUpdateCategoryMutation()
  const [deleteCategory] = useDeleteCategoryMutation()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return
    await createCategory({ name: name.trim(), description: description.trim() }).unwrap()
    setName('')
    setDescription('')
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Administration</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Categories</h2>
      </div>

      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-[1fr_1fr_auto]"
      >
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500"
          placeholder="Category name"
          aria-label="Category name"
        />
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          className="h-10 rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-indigo-500"
          placeholder="Description"
          aria-label="Category description"
        />
        <Button type="submit" disabled={creating}>
          {creating ? 'Adding...' : 'Add category'}
        </Button>
      </form>

      {isLoading && <Loader label="Loading categories..." />}
      {data && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.data.categories.map((category) => (
                <tr key={category._id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">{category.name}</p>
                    {category.description && (
                      <p className="mt-1 text-slate-500">{category.description}</p>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={category.isActive ? 'green' : 'slate'}>
                      {category.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          updateCategory({
                            id: category._id,
                            isActive: !category.isActive,
                          })
                        }
                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {category.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteId(category._id)}
                        className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete category"
        description="This category can only be deleted if no tickets reference it."
        confirmLabel="Delete"
        onClose={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return
          await deleteCategory(deleteId).unwrap()
          setDeleteId(null)
        }}
      />
    </div>
  )
}

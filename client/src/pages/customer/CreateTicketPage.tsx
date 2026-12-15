import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { TicketForm, type TicketFormValues } from '../../components/tickets/TicketForm'
import { Loader } from '../../components/common/Loader'
import { EmptyState } from '../../components/common/EmptyState'
import {
  useCreateTicketMutation,
  useGetCategoriesQuery,
} from '../../features/tickets/ticketApi'

export function CreateTicketPage() {
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState('')
  const { data: categoriesData, isLoading: categoriesLoading, isError: categoriesError } =
    useGetCategoriesQuery()
  const [createTicket, { isLoading }] = useCreateTicketMutation()

  const submit = async (values: TicketFormValues) => {
    setErrorMessage('')
    try {
      const response = await createTicket(values).unwrap()
      navigate(`/tickets/${response.data.ticket._id}`, { replace: true })
    } catch (error) {
      const message =
        typeof error === 'object' && error && 'data' in error
          ? String((error as { data?: { message?: string } }).data?.message ?? 'Unable to create ticket')
          : 'Unable to create ticket'
      setErrorMessage(message)
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-slate-500">Support request</p>
        <h2 className="mt-1 text-2xl font-semibold text-slate-900">Create a new ticket</h2>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-5 md:p-6">
        {categoriesLoading && <Loader label="Loading categories..." />}
        {categoriesError && (
          <EmptyState title="Categories unavailable" description="No active categories could be loaded." />
        )}
        {categoriesData && (
          <>
            {errorMessage && (
              <p className="mb-5 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
            )}
            <TicketForm
              categories={categoriesData.data.categories}
              isSubmitting={isLoading}
              onSubmit={submit}
            />
          </>
        )}
      </section>
    </div>
  )
}

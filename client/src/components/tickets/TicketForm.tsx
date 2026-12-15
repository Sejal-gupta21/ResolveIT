import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '../common/Button'
import { Input } from '../common/Input'
import { Select } from '../common/Select'
import type { TicketCategory } from '../../types'

const ticketSchema = z.object({
  subject: z.string().trim().min(5, 'Subject must be at least 5 characters').max(200),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  categoryId: z.string().min(1, 'Select a category'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
})

export type TicketFormValues = z.infer<typeof ticketSchema>

interface TicketFormProps {
  categories: TicketCategory[]
  isSubmitting: boolean
  onSubmit: (values: TicketFormValues) => Promise<void>
}

export function TicketForm({ categories, isSubmitting, onSubmit }: TicketFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema),
    defaultValues: { priority: 'MEDIUM' },
  })

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>
      <Input
        id="subject"
        label="Subject"
        placeholder="Brief summary of the issue"
        error={errors.subject?.message}
        {...register('subject')}
      />
      <div className="space-y-1.5">
        <label htmlFor="description" className="block text-sm font-medium text-slate-700">Description</label>
        <textarea
          id="description"
          rows={8}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          placeholder="Describe what happened, when it started, and any expected behavior..."
          {...register('description')}
        />
        {errors.description && <p className="text-xs text-red-600">{errors.description.message}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Select id="categoryId" label="Category" error={errors.categoryId?.message} {...register('categoryId')}>
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category._id} value={category._id}>{category.name}</option>
          ))}
        </Select>
        <Select id="priority" label="Priority" error={errors.priority?.message} {...register('priority')}>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="URGENT">Urgent</option>
        </Select>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating...' : 'Create ticket'}
        </Button>
      </div>
    </form>
  )
}

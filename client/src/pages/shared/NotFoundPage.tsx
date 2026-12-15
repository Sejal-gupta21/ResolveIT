import { Link } from 'react-router-dom'

import { Button } from '../../components/common/Button'

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-6">
      <section className="max-w-md text-center">
        <p className="text-sm font-semibold text-indigo-600">404</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Page not found</h1>
        <p className="mt-3 text-slate-500">The page you requested does not exist.</p>
        <Link to="/dashboard" className="mt-6 inline-block">
          <Button>Return to dashboard</Button>
        </Link>
      </section>
    </main>
  )
}

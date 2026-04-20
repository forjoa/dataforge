import { redirect } from 'next/navigation'

// Root redirects to the exercises list — the main entry point of the app
export default function RootPage() {
  redirect('/exercises')
}

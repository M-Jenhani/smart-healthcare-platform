import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import '../styles/globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Smart Healthcare Platform',
  description: 'Service-Oriented Healthcare Management System',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-blue-600 text-white p-4 shadow-lg">
          <div className="container mx-auto flex justify-between items-center">
            <h1 className="text-2xl font-bold">Smart Healthcare Platform</h1>
            <div className="space-x-4">
              <a href="/" className="hover:text-blue-200">Home</a>
              <a href="/patients" className="hover:text-blue-200">Patients</a>
              <a href="/appointments" className="hover:text-blue-200">Appointments</a>
              <a href="/emergency" className="hover:text-blue-200">Emergency</a>
            </div>
          </div>
        </nav>
        <main className="container mx-auto p-4">
          {children}
        </main>
        <footer className="bg-gray-800 text-white text-center p-4 mt-8">
          <p>&copy; 2025 Smart Healthcare Platform - Service Oriented Computing Project</p>
        </footer>
      </body>
    </html>
  )
}

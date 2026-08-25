"use client"

import CompanySidebar from "../components/CompanySidebar"

export default function CompanyLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#EEF3FB] ">
      <CompanySidebar />
      <main className="lg:mr-64 p-4 md:p-8 transition-all duration-300">
        <div className="max-w-7xl mx-auto space-y-6">
                  {children}
        </div>
      </main>
    </div>
  )
}

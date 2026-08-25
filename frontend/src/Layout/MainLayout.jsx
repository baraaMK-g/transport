import Sidebar from "../components/Sidebar"

export default function MainLayout({ children }) {
  return (
    <div
      dir="rtl"
      className="min-h-screen bg-[#EEF3FB]"
    >
      <Sidebar />

      <main className="transition-all duration-300 mr-0 lg:mr-[250px] p-4 md:p-8">
        {children}
      </main>
    </div>
  )
}

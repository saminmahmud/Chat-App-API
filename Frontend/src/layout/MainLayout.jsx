import { Outlet } from "react-router";
import { Toaster } from "react-hot-toast";


export default function MainLayout() {
  return (
    <div className="bg-app text-white font-sans min-h-screen">
      <Toaster position="top-right" />
      <Outlet />
    </div>
  )
}

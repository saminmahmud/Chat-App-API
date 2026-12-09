import { Outlet } from "react-router";
import { Toaster } from "react-hot-toast";


export default function MainLayout() {
  return (
    <div className="bg-app text-white font-sans min-h-screen grid place-items-center p-4">
      <Toaster position="top-right" />
      <Outlet />
    </div>
  )
}

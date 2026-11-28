import { Outlet } from "react-router";

export default function MainLayout() {
  return (
    <div className="bg-app text-white font-sans min-h-screen grid place-items-center p-4">
      <Outlet />
    </div>
  )
}

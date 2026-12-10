import { Droplets } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

// Page frame shared by every screen: coloured header with the app name, then the page content.
export default function Layout() {
  return (
    <div className="min-h-screen bg-background">
      <header className="bg-linear-to-r from-teal-700 to-sky-700 text-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center px-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-white/15">
              <Droplets className="size-5" />
            </span>
            <span>
              <span className="block text-lg leading-tight font-semibold">Farm Water Log</span>
              <span className="block text-xs text-teal-100">
                Track water use and savings from irrigation automation
              </span>
            </span>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}

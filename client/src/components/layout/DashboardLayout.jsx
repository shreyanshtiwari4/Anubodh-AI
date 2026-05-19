import { Outlet } from "react-router-dom";

function DashboardLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex">
        
        <aside className="w-64 border-r min-h-screen p-4">
          Sidebar
        </aside>

        <main className="flex-1 p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;
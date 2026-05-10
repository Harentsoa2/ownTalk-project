import { SidebarProvider } from "@/components/ui/sidebar";

import { DashboardNavbar } from "@/modules/dashboard/ui/components/dashboard-navbar";
import { DashboardSidebar } from "@/modules/dashboard/ui/components/dashboard-sidebar";

interface Props {
  children: React.ReactNode;
}

const Layout = ({ children }: Props) => {
  return ( 
    <SidebarProvider>
      <DashboardSidebar />
      <main className="flex h-screen w-screen flex-col bg-[linear-gradient(180deg,#fff7f7_0%,#ffffff_36%,#f8fafc_100%)]">
        <DashboardNavbar />
        {children}
      </main>
    </SidebarProvider>
  );
};
 
export default Layout;

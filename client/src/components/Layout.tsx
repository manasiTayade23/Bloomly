import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "./Sidebar";
import { ChatBot } from "./ChatBot";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user } = useAuth();

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <header className="bg-white border-b border-gray-200 lg:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <button className="text-gray-500 hover:text-gray-700">
              <i className="fas fa-bars text-xl"></i>
            </button>
            <h1 className="text-lg font-semibold text-gray-900">Smart Workforce AI</h1>
            <div className="w-6"></div>
          </div>
        </header>
        <main className="flex-1 overflow-auto bg-gray-50">
          {children}
        </main>
      </div>
      {user?.role === "admin" && <ChatBot />}
    </div>
  );
}

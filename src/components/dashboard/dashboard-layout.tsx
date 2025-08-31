"use client";

import { useState } from "react";
import { Header } from "./header";
import { Sidebar } from "./sidebar";

interface DashboardLayoutProps {
	children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
	const [sidebarOpen, setSidebarOpen] = useState(false);

	const toggleSidebar = () => {
		setSidebarOpen(!sidebarOpen);
	};

	const closeSidebar = () => {
		setSidebarOpen(false);
	};

	return (
		<div className="min-h-screen bg-background">
			<Header onMenuClick={toggleSidebar} />

			<div className="flex">
				<aside className="hidden md:block w-64 border-r bg-background/95">
					<Sidebar />
				</aside>

				{sidebarOpen && (
					<div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden" onClick={closeSidebar}>
						<aside className="fixed left-0 top-14 h-[calc(100vh-3.5rem)] w-64 border-r bg-background">
							<Sidebar />
						</aside>
					</div>
				)}

				<main className="flex-1 overflow-hidden h-screen">
					<div className="h-[calc(100vh-3.5rem)] overflow-auto">
						<div className="p-4 lg:p-6">{children}</div>
					</div>
				</main>
			</div>
		</div>
	);
}

"use client";

import { Package, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
	onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
	return (
		<header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
			<div className="flex h-14 items-center px-4 lg:px-6">
				<Button variant="ghost" size="sm" className="md:hidden mr-2" onClick={onMenuClick}>
					<Menu className="h-5 w-5" />
					<span className="sr-only">Toggle menu</span>
				</Button>

				<div className="flex items-center gap-2 font-semibold">
					<Package className="h-6 w-6 text-primary" />
					<span className="text-lg font-bold">Product Dashboard</span>
				</div>

				<div className="ml-auto flex items-center gap-2">
					<div className="text-sm text-muted-foreground hidden sm:block">Manage your products efficiently</div>
				</div>
			</div>
		</header>
	);
}

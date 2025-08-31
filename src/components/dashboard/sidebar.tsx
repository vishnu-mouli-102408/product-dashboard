"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Package, Home, ShoppingCart, BarChart3, Settings, PlusCircle } from "lucide-react";

const navItems = [
	{
		name: "Dashboard",
		href: "#dashboard",
		icon: Home,
		active: true,
	},
	{
		name: "Products",
		href: "#products",
		icon: Package,
		active: false,
	},
	{
		name: "Orders",
		href: "#orders",
		icon: ShoppingCart,
		active: false,
	},
	{
		name: "Analytics",
		href: "#analytics",
		icon: BarChart3,
		active: false,
	},
	{
		name: "Settings",
		href: "#settings",
		icon: Settings,
		active: false,
	},
];

interface SidebarProps {
	className?: string;
}

function SidebarContent({ className }: SidebarProps) {
	return (
		<div className={cn("pb-12 min-h-screen", className)}>
			<div className="space-y-4 py-4">
				<div className="px-3 py-2">
					<h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">Navigation</h2>
					<div className="space-y-1">
						{navItems.map((item) => (
							<Tooltip key={item.name}>
								<TooltipTrigger asChild>
									<Button
										variant={item.active ? "secondary" : "ghost"}
										className={cn("w-full justify-start", item.active && "bg-secondary")}
									>
										<item.icon className="mr-2 h-4 w-4" />
										{item.name}
									</Button>
								</TooltipTrigger>
								<TooltipContent side="right">
									<p>{item?.active ? item?.name : "This is static and kept for UI demonstration"}</p>
								</TooltipContent>
							</Tooltip>
						))}
					</div>
				</div>

				<div className="px-3 py-2">
					<h2 className="mb-2 px-4 text-lg font-semibold tracking-tight">Quick Actions</h2>
					<div className="space-y-1">
						<Tooltip>
							<TooltipTrigger asChild>
								<Button variant="ghost" className="w-full justify-start">
									<PlusCircle className="mr-2 h-4 w-4" />
									Add Product
								</Button>
							</TooltipTrigger>
							<TooltipContent side="right">
								<p>This is static and kept for UI demonstration</p>
							</TooltipContent>
						</Tooltip>
					</div>
				</div>
			</div>
		</div>
	);
}

export function Sidebar({ className }: SidebarProps) {
	return (
		<div className={cn("pb-12 w-64", className)}>
			<SidebarContent />
		</div>
	);
}

interface MobileSidebarProps {
	children: React.ReactNode;
}

export function MobileSidebar({ children }: MobileSidebarProps) {
	const [open, setOpen] = useState(false);

	return (
		<Sheet open={open} onOpenChange={setOpen}>
			<SheetTrigger asChild>{children}</SheetTrigger>
			<SheetContent side="left" className="p-0 w-64">
				<ScrollArea className="h-full">
					<SidebarContent />
				</ScrollArea>
			</SheetContent>
		</Sheet>
	);
}

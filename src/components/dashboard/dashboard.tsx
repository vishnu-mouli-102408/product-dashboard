"use client";

import { useState } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { ProductsTable } from "@/components/products/products-table";
import { ProductFormDialog } from "@/components/products/product-form-dialog";
import { type Product } from "@/types/product";

export function Dashboard() {
	const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
	const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
	const [editingProduct, setEditingProduct] = useState<Product | null>(null);

	const handleAddProduct = () => {
		setEditingProduct(null);
		setIsAddDialogOpen(true);
	};

	const handleEditProduct = (product: Product) => {
		setEditingProduct(product);
		setIsEditDialogOpen(true);
	};

	const handleCloseAddDialog = (open: boolean) => {
		setIsAddDialogOpen(open);
		if (!open) {
			setEditingProduct(null);
		}
	};

	const handleCloseEditDialog = (open: boolean) => {
		setIsEditDialogOpen(open);
		if (!open) {
			setEditingProduct(null);
		}
	};

	return (
		<DashboardLayout>
			<div className="space-y-6">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Product Dashboard</h1>
					<p className="text-muted-foreground">Manage your product inventory</p>
				</div>
				<ProductsTable onAddProduct={handleAddProduct} onEditProduct={handleEditProduct} />
				{isAddDialogOpen && <ProductFormDialog open={isAddDialogOpen} onOpenChange={handleCloseAddDialog} />}
				{isEditDialogOpen && (
					<ProductFormDialog
						open={isEditDialogOpen}
						onOpenChange={handleCloseEditDialog}
						product={editingProduct || undefined}
					/>
				)}
			</div>
		</DashboardLayout>
	);
}

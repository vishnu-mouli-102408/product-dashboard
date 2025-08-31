"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronLeft, ChevronRight, Search, Plus, Edit, Trash2, Filter, AlertCircle } from "lucide-react";
import { Product } from "@/types/product";
import { API_BASE_URL, API_ENDPOINTS } from "@/constants";
import { Avatar, AvatarFallback } from "../ui/avatar";

interface ProductsTableProps {
	onAddProduct: () => void;
	onEditProduct: (product: Product) => void;
}

export function ProductsTable({ onAddProduct, onEditProduct }: ProductsTableProps) {
	const [currentPage, setCurrentPage] = useState(1);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedCategory, setSelectedCategory] = useState<string>("all");
	const queryClient = useQueryClient();

	const skip = (currentPage - 1) * 10;

	const {
		data: productsData,
		isLoading,
		isError,
		error,
	} = useQuery({
		queryKey: ["products", currentPage, searchTerm, selectedCategory],
		queryFn: async () => {
			let url = `${API_BASE_URL}${API_ENDPOINTS.PRODUCTS}`;

			if (searchTerm && searchTerm.trim()) {
				url = `${API_BASE_URL}${API_ENDPOINTS.PRODUCTS_SEARCH}?q=${searchTerm}`;
			} else if (selectedCategory && selectedCategory !== "all") {
				url = `${API_BASE_URL}/products/category/${selectedCategory}`;
			}

			if (url.includes("?")) {
				url = url + `&limit=${10}&skip=${skip}`;
			} else {
				url = url + `?limit=${10}&skip=${skip}`;
			}

			const response = await fetch(url);
			if (!response.ok) {
				throw new Error("Failed to fetch products");
			}
			const data = await response.json();
			return data;
		},
	});

	const { data: categories } = useQuery<{ name: string; slug: string; url: string }[]>({
		queryKey: ["categories"],
		queryFn: async (): Promise<{ name: string; slug: string; url: string }[]> => {
			const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.CATEGORIES}`);
			if (!response.ok) {
				throw new Error("Failed to fetch categories");
			}
			const data: { name: string; slug: string; url: string }[] = await response.json();
			return data;
		},
	});

	const deleteProductMutation = useMutation({
		mutationFn: async (id: number) => {
			const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PRODUCTS}/${id}`, {
				method: "DELETE",
			});
			const data = await response.json();
			return data;
		},
		onMutate: async (deletedId: number) => {
			await queryClient.cancelQueries({ queryKey: ["products"] });
			const previousData = queryClient.getQueriesData({ queryKey: ["products"] });
			queryClient.setQueriesData({ queryKey: ["products"] }, (oldData: any) => {
				if (!oldData) return oldData;
				return {
					...oldData,
					products: oldData.products.filter((product: Product) => product.id !== deletedId),
					total: oldData.total - 1,
				};
			});

			return { previousData };
		},
		onError: (_error, _variables, context) => {
			if (context?.previousData) {
				context.previousData.forEach(([queryKey, data]) => {
					queryClient.setQueryData(queryKey, data);
				});
			}
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: ["products"] });
		},
	});

	const products = productsData?.products || [];
	const totalProducts = productsData?.total || 0;
	const totalPages = Math.ceil(totalProducts / 10);

	const handleSearch = (value: string) => {
		setSearchTerm(value);
		setCurrentPage(1);
	};

	const handleCategoryChange = (category: string) => {
		setSelectedCategory(category);
		setCurrentPage(1);
	};

	const handleDelete = async (id: number, title: string) => {
		if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
			try {
				await deleteProductMutation.mutateAsync(id);
			} catch (error) {
				console.error("Delete failed:", error);
			}
		}
	};

	const goToPage = (page: number) => {
		setCurrentPage(Math.max(1, Math.min(page, totalPages)));
	};

	const LoadingSkeleton = () => (
		<>
			{/* Desktop Loading Skeleton */}
			<div className="hidden md:block">
				<div className="rounded-md border">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Product</TableHead>
								<TableHead>Category</TableHead>
								<TableHead>Price</TableHead>
								<TableHead>Stock</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{Array.from({ length: 10 }).map((_, i) => (
								<TableRow key={i}>
									<TableCell>
										<div className="flex items-center gap-3">
											<Skeleton className="h-10 w-10 rounded" />
											<div className="space-y-2">
												<Skeleton className="h-4 w-[150px]" />
												<Skeleton className="h-3 w-[100px]" />
											</div>
										</div>
									</TableCell>
									<TableCell>
										<Skeleton className="h-6 w-20" />
									</TableCell>
									<TableCell>
										<Skeleton className="h-4 w-16" />
									</TableCell>
									<TableCell>
										<Skeleton className="h-6 w-24" />
									</TableCell>
									<TableCell className="text-right">
										<div className="flex items-center justify-end gap-2">
											<Skeleton className="h-8 w-8" />
											<Skeleton className="h-8 w-8" />
										</div>
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			</div>

			{/* Mobile Loading Skeleton */}
			<div className="md:hidden space-y-4">
				{Array.from({ length: 10 }).map((_, i) => (
					<Card key={i} className="p-4">
						<div className="flex items-start gap-3">
							<Skeleton className="h-16 w-16 rounded flex-shrink-0" />
							<div className="flex-1 space-y-3">
								<div className="flex items-start justify-between">
									<div className="space-y-2 flex-1">
										<Skeleton className="h-5 w-[180px]" />
										<Skeleton className="h-4 w-[120px]" />
									</div>
									<div className="flex gap-1">
										<Skeleton className="h-8 w-8" />
										<Skeleton className="h-8 w-8" />
									</div>
								</div>
								<div className="flex gap-2">
									<Skeleton className="h-5 w-20" />
									<Skeleton className="h-5 w-24" />
								</div>
								<Skeleton className="h-6 w-16" />
							</div>
						</div>
					</Card>
				))}
			</div>
		</>
	);

	return (
		<Card>
			<CardHeader>
				<div className="flex md:items-center justify-between">
					<div>
						<CardTitle>Products</CardTitle>
						<CardDescription>
							Manage your product inventory
							{totalProducts > 0 && <span className="ml-2 text-sm font-medium">({totalProducts} total products)</span>}
						</CardDescription>
					</div>
					<Button onClick={onAddProduct} className="gap-2">
						<Plus className="h-4 w-4" />
						Add Product
					</Button>
				</div>

				<div className="flex flex-col sm:flex-row gap-4">
					<div className="relative flex-1">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
						<Input
							placeholder="Search products..."
							value={searchTerm}
							onChange={(e) => handleSearch(e.target.value)}
							className="pl-10"
						/>
					</div>

					{categories && (
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="outline" className="gap-2">
									<Filter className="h-4 w-4" />
									{selectedCategory === "all" ? "All Categories" : selectedCategory || "Select Category"}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent align="end" className="w-48">
								<DropdownMenuItem onClick={() => handleCategoryChange("all")}>All Categories</DropdownMenuItem>
								{categories.map((category: { name: string; slug: string; url: string }) => (
									<DropdownMenuItem key={category.name} onClick={() => handleCategoryChange(category.name)}>
										{category.name}
									</DropdownMenuItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
					)}
				</div>
			</CardHeader>

			<CardContent className="px-4">
				{isError && (
					<Alert variant="destructive" className="mb-4">
						<AlertCircle className="h-4 w-4" />
						<AlertDescription>{error instanceof Error ? error.message : "Failed to load products"}</AlertDescription>
					</Alert>
				)}

				{isLoading && <LoadingSkeleton />}

				{!isLoading && !isError && products.length === 0 && (
					<div className="text-center py-8">
						<p className="text-muted-foreground">
							{searchTerm || selectedCategory !== "all"
								? "No products found matching your criteria"
								: "No products available"}
						</p>
						{searchTerm || selectedCategory !== "all" ? (
							<Button
								variant="outline"
								onClick={() => {
									setSearchTerm("");
									setSelectedCategory("all");
								}}
								className="mt-2"
							>
								Clear filters
							</Button>
						) : (
							<Button onClick={onAddProduct} className="mt-2 gap-2">
								<Plus className="h-4 w-4" />
								Add your first product
							</Button>
						)}
					</div>
				)}

				{!isLoading && !isError && products.length > 0 && (
					<>
						{/* Desktop View */}
						<div className="hidden md:block">
							<div className="rounded-md border">
								<Table>
									<TableHeader>
										<TableRow>
											<TableHead>Product</TableHead>
											<TableHead>Category</TableHead>
											<TableHead>Price</TableHead>
											<TableHead>Stock</TableHead>
											<TableHead className="text-right">Actions</TableHead>
										</TableRow>
									</TableHeader>
									<TableBody>
										{products.map((product: Product) => (
											<TableRow key={product.id} className="hover:bg-muted/50">
												<TableCell>
													<div className="flex items-center gap-3">
														{product.thumbnail ? (
															<img
																src={product.thumbnail}
																alt={product.title}
																className="h-10 w-10 rounded object-cover"
																onError={(e) => {
																	(e.target as HTMLImageElement).style.display = "none";
																}}
															/>
														) : (
															<Avatar className="h-10 w-10">
																<AvatarFallback>{product.title.charAt(0).toUpperCase()}</AvatarFallback>
															</Avatar>
														)}
														<div>
															<div className="font-medium">{product.title}</div>
															{product.brand && <div className="text-sm text-muted-foreground">{product.brand}</div>}
														</div>
													</div>
												</TableCell>
												<TableCell>
													<Badge variant="secondary">{product.category}</Badge>
												</TableCell>
												<TableCell>
													<span className="font-medium">${product.price.toFixed(2)}</span>
												</TableCell>
												<TableCell>
													<Badge
														variant={product.stock > 10 ? "default" : product.stock > 0 ? "secondary" : "destructive"}
													>
														{product.stock} in stock
													</Badge>
												</TableCell>
												<TableCell className="text-right">
													<div className="flex items-center justify-end gap-2">
														<Button variant="ghost" size="sm" onClick={() => onEditProduct(product)}>
															<Edit className="h-4 w-4" />
														</Button>
														<Button
															variant="ghost"
															size="sm"
															onClick={() => handleDelete(product.id, product.title)}
															disabled={deleteProductMutation.isPending}
														>
															<Trash2 className="h-4 w-4" />
														</Button>
													</div>
												</TableCell>
											</TableRow>
										))}
									</TableBody>
								</Table>
							</div>
						</div>

						{/* Mobile View */}
						<div className="md:hidden space-y-4">
							{products.map((product: Product) => (
								<Card key={product.id} className="p-4">
									<div className="flex items-start gap-3">
										{product.thumbnail ? (
											<img
												src={product.thumbnail}
												alt={product.title}
												className="h-16 w-16 rounded object-cover flex-shrink-0"
												onError={(e) => {
													(e.target as HTMLImageElement).style.display = "none";
												}}
											/>
										) : (
											<Avatar className="h-16 w-16 flex-shrink-0">
												<AvatarFallback className="text-lg">{product.title.charAt(0).toUpperCase()}</AvatarFallback>
											</Avatar>
										)}
										<div className="flex-1 min-w-0">
											<div className="flex items-start justify-between">
												<div className="flex-1 min-w-0">
													<h3 className="font-medium text-base leading-tight">{product.title}</h3>
													{product.brand && <p className="text-sm text-muted-foreground mt-1">{product.brand}</p>}
												</div>
												<div className="flex gap-1 ml-2">
													<Button
														variant="ghost"
														size="sm"
														onClick={() => onEditProduct(product)}
														className="h-8 w-8 p-0"
													>
														<Edit className="h-4 w-4" />
													</Button>
													<Button
														variant="ghost"
														size="sm"
														onClick={() => handleDelete(product.id, product.title)}
														disabled={deleteProductMutation.isPending}
														className="h-8 w-8 p-0"
													>
														<Trash2 className="h-4 w-4" />
													</Button>
												</div>
											</div>
											<div className="flex items-center gap-2 mt-3">
												<Badge variant="secondary" className="text-xs">
													{product.category}
												</Badge>
												<Badge
													variant={product.stock > 10 ? "default" : product.stock > 0 ? "secondary" : "destructive"}
													className="text-xs"
												>
													{product.stock} in stock
												</Badge>
											</div>
											<div className="mt-3">
												<span className="text-lg font-semibold">${product.price.toFixed(2)}</span>
											</div>
										</div>
									</div>
								</Card>
							))}
						</div>

						{totalPages > 1 && (
							<div className="mt-4">
								<div className="hidden md:flex items-center justify-between">
									<div className="text-sm text-muted-foreground">
										Showing {skip + 1} to {Math.min(skip + 10, totalProducts)} of {totalProducts} products
									</div>
									<div className="flex items-center gap-2">
										<Button
											variant="outline"
											size="sm"
											onClick={() => goToPage(currentPage - 1)}
											disabled={currentPage <= 1}
										>
											<ChevronLeft className="h-4 w-4" />
											Previous
										</Button>
										<span className="text-sm font-medium">
											Page {currentPage} of {totalPages}
										</span>
										<Button
											variant="outline"
											size="sm"
											onClick={() => goToPage(currentPage + 1)}
											disabled={currentPage >= totalPages}
										>
											Next
											<ChevronRight className="h-4 w-4" />
										</Button>
									</div>
								</div>

								<div className="md:hidden space-y-4">
									<div className="text-center text-sm text-muted-foreground">
										Showing {skip + 1}-{Math.min(skip + 10, totalProducts)} of {totalProducts}
									</div>
									<div className="flex items-center justify-center gap-2">
										<Button
											variant="outline"
											size="sm"
											onClick={() => goToPage(currentPage - 1)}
											disabled={currentPage <= 1}
											className="flex-1 max-w-[120px]"
										>
											<ChevronLeft className="h-4 w-4" />
											Previous
										</Button>
										<div className="px-3 py-2 text-sm font-medium bg-muted rounded-md min-w-[80px] text-center">
											{currentPage} / {totalPages}
										</div>
										<Button
											variant="outline"
											size="sm"
											onClick={() => goToPage(currentPage + 1)}
											disabled={currentPage >= totalPages}
											className="flex-1 max-w-[120px]"
										>
											Next
											<ChevronRight className="h-4 w-4" />
										</Button>
									</div>
								</div>
							</div>
						)}
					</>
				)}
			</CardContent>
		</Card>
	);
}

"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle } from "lucide-react";
import { CreateProductSchema, type CreateProduct, type Product } from "@/types/product";
import { API_BASE_URL, API_ENDPOINTS } from "@/constants";

interface ProductFormDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	product?: Product;
}

export function ProductFormDialog({ open, onOpenChange, product }: ProductFormDialogProps) {
	const isEditing = product;
	const queryClient = useQueryClient();

	console.log("product", product);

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

	console.log("categories", categories);

	const createMutation = useMutation({
		mutationFn: async (productData: CreateProduct) => {
			const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PRODUCTS_ADD}`, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(productData),
			});
			const data = await response.json();
			return data;
		},
		onMutate: async (newProductData: CreateProduct) => {
			await queryClient.cancelQueries({ queryKey: ["products"] });

			const tempProduct: Product = {
				id: Date.now(),
				title: newProductData.title,
				description: newProductData.description || "",
				category: newProductData.category,
				price: newProductData.price,
				stock: newProductData.stock,
				brand: newProductData.brand || "",
				tags: newProductData.tags || [],
				rating: 0,
				discountPercentage: 0,
				thumbnail: "",
				images: [],
			};

			queryClient.setQueriesData({ queryKey: ["products"] }, (oldData: any) => {
				if (!oldData) return oldData;

				return {
					...oldData,
					products: [tempProduct, ...oldData.products],
					total: oldData.total + 1,
				};
			});

			return { tempProduct };
		},
		onSuccess: (newProduct: Product, variables, context) => {
			queryClient.setQueriesData({ queryKey: ["products"] }, (oldData: any) => {
				if (!oldData) return oldData;

				return {
					...oldData,
					products: oldData.products.map((product: Product) =>
						product.id === context?.tempProduct.id ? newProduct : product
					),
				};
			});
		},
		onError: (_error, _variables, context) => {
			queryClient.setQueriesData({ queryKey: ["products"] }, (oldData: any) => {
				if (!oldData || !context?.tempProduct) return oldData;

				return {
					...oldData,
					products: oldData.products.filter((product: Product) => product.id !== context.tempProduct.id),
					total: oldData.total - 1,
				};
			});
		},
	});

	const updateMutation = useMutation({
		mutationFn: async (productData: CreateProduct & { id: number }) => {
			const { id, ...updateData } = productData;
			const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.PRODUCTS}/${id}`, {
				method: "PUT",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(updateData),
			});
			const data = await response.json();
			return data;
		},
		onMutate: async (updatedProductData: CreateProduct & { id: number }) => {
			await queryClient.cancelQueries({ queryKey: ["products"] });

			const previousData = queryClient.getQueriesData({ queryKey: ["products"] });

			queryClient.setQueriesData({ queryKey: ["products"] }, (oldData: any) => {
				if (!oldData) return oldData;

				return {
					...oldData,
					products: oldData.products.map((product: Product) =>
						product.id === updatedProductData.id ? { ...product, ...updatedProductData } : product
					),
				};
			});

			return { previousData };
		},
		onSuccess: (updatedProduct: Product) => {
			queryClient.setQueriesData({ queryKey: ["products"] }, (oldData: any) => {
				if (!oldData) return oldData;

				return {
					...oldData,
					products: oldData.products.map((product: Product) =>
						product.id === updatedProduct.id ? updatedProduct : product
					),
				};
			});
		},
		onError: (_error, _variables, context) => {
			if (context?.previousData) {
				context.previousData.forEach(([queryKey, data]) => {
					queryClient.setQueryData(queryKey, data);
				});
			}
		},
	});

	const form = useForm<CreateProduct>({
		resolver: zodResolver(CreateProductSchema),
		defaultValues: {
			title: "",
			description: "",
			category: "",
			price: 0,
			stock: 0,
			brand: "",
			tags: [],
		},
	});

	useEffect(() => {
		if (open) {
			if (isEditing && product) {
				form.reset({
					title: product.title || "",
					description: product.description || "",
					category: product.category || "",
					price: product.price || 0,
					stock: product.stock || 0,
					brand: product.brand || "",
					tags: product.tags || [],
				});
			} else {
				form.reset({
					title: "",
					description: "",
					category: "",
					price: 0,
					stock: 0,
					brand: "",
					tags: [],
				});
			}
		}
	}, [open, isEditing, product, form]);

	const currentMutation = isEditing ? updateMutation : createMutation;

	const onSubmit = async (data: CreateProduct) => {
		try {
			if (isEditing && product) {
				await updateMutation.mutateAsync({
					id: product.id,
					...data,
				});
			} else {
				await createMutation.mutateAsync(data);
			}

			onOpenChange(false);
			form.reset();
		} catch (error) {
			console.error("Form submission error:", error);
		}
	};

	const handleCancel = () => {
		onOpenChange(false);
		form.reset();
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[525px] max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>{isEditing ? "Edit Product" : "Add New Product"}</DialogTitle>
					<DialogDescription>
						{isEditing ? "Update the product information below." : "Fill in the details to create a new product."}
					</DialogDescription>
				</DialogHeader>

				{currentMutation.isError && (
					<Alert variant="destructive">
						<AlertCircle className="h-4 w-4" />
						<AlertDescription>
							{currentMutation.error instanceof Error
								? currentMutation.error.message
								: "An error occurred while saving the product"}
						</AlertDescription>
					</Alert>
				)}

				<Form {...form}>
					<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
						<FormField
							control={form.control}
							name="title"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Title *</FormLabel>
									<FormControl>
										<Input placeholder="Enter product title" {...field} disabled={currentMutation.isPending} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<FormField
							control={form.control}
							name="description"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Description *</FormLabel>
									<FormControl>
										<Textarea
											placeholder="Enter product description"
											className="min-h-[80px]"
											{...field}
											disabled={currentMutation.isPending}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="category"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Category *</FormLabel>
										<Select onValueChange={field.onChange} value={field.value} disabled={currentMutation.isPending}>
											<FormControl>
												<SelectTrigger className="w-full">
													<SelectValue placeholder="Select category" />
												</SelectTrigger>
											</FormControl>
											<SelectContent>
												{categories?.map((category: { name: string; slug: string; url: string }) => (
													<SelectItem key={category.name} value={category.slug}>
														{category.name}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="brand"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Brand</FormLabel>
										<FormControl>
											<Input placeholder="Enter brand name" {...field} disabled={currentMutation.isPending} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
							<FormField
								control={form.control}
								name="price"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Price ($) *</FormLabel>
										<FormControl>
											<Input
												type="number"
												step="0.01"
												min="0"
												placeholder="0.00"
												{...field}
												onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
												disabled={currentMutation.isPending}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="stock"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Stock Quantity *</FormLabel>
										<FormControl>
											<Input
												type="number"
												min="0"
												placeholder="0"
												{...field}
												onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
												disabled={currentMutation.isPending}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>

						<DialogFooter className="gap-2">
							<Button type="button" variant="outline" onClick={handleCancel} disabled={currentMutation.isPending}>
								Cancel
							</Button>
							<Button type="submit" disabled={currentMutation.isPending} className="gap-2">
								{currentMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
								{isEditing ? "Update Product" : "Create Product"}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
}

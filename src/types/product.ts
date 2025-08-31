import { z } from "zod";

export const ProductSchema = z.object({
	id: z.number(),
	title: z.string().min(1, "Title is required"),
	description: z.string().optional(),
	category: z.string().min(1, "Category is required"),
	price: z.number().min(0, "Price must be positive"),
	discountPercentage: z.number().optional(),
	rating: z.number().optional(),
	stock: z.number().int().min(0, "Stock must be non-negative"),
	tags: z.array(z.string()).optional(),
	brand: z.string().optional(),
	sku: z.string().optional(),
	weight: z.number().optional(),
	dimensions: z
		.object({
			width: z.number(),
			height: z.number(),
			depth: z.number(),
		})
		.optional(),
	warrantyInformation: z.string().optional(),
	shippingInformation: z.string().optional(),
	availabilityStatus: z.string().optional(),
	reviews: z
		.array(
			z.object({
				rating: z.number(),
				comment: z.string(),
				date: z.string(),
				reviewerName: z.string(),
				reviewerEmail: z.string(),
			})
		)
		.optional(),
	returnPolicy: z.string().optional(),
	minimumOrderQuantity: z.number().optional(),
	meta: z
		.object({
			createdAt: z.string(),
			updatedAt: z.string(),
			barcode: z.string(),
			qrCode: z.string(),
		})
		.optional(),
	images: z.array(z.string()).optional(),
	thumbnail: z.string().optional(),
});

export const CreateProductSchema = z.object({
	title: z.string().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
	description: z.string().min(1, "Description is required").max(500, "Description must be less than 500 characters"),
	category: z.string().min(1, "Category is required"),
	price: z.number().min(0.01, "Price must be greater than 0"),
	stock: z.number().int().min(0, "Stock must be non-negative"),
	brand: z.string().optional(),
	tags: z.array(z.string()).optional(),
});

export const UpdateProductSchema = CreateProductSchema.partial().extend({
	id: z.number(),
});

export const ProductsResponseSchema = z.object({
	products: z.array(ProductSchema),
	total: z.number(),
	skip: z.number(),
	limit: z.number(),
});

export const CategoriesResponseSchema = z.array(z.string());

export type Product = z.infer<typeof ProductSchema>;
export type CreateProduct = z.infer<typeof CreateProductSchema>;
export type UpdateProduct = z.infer<typeof UpdateProductSchema>;
export type ProductsResponse = z.infer<typeof ProductsResponseSchema>;
export type CategoriesResponse = z.infer<typeof CategoriesResponseSchema>;

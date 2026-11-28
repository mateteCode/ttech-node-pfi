import * as productsModel from '../models/products.model.js';

/**
 * Fetches all products from the data layer.
 */
export async function getAllProductsService(model = productsModel) {
  return await model.getAllProducts();
}

/**
 * Fetches a single product by ID from the data layer.
 */
export async function getProductByIdService(id, model = productsModel) {
  return await model.getProductById(id);
}

/**
 * Creates a new product in the data layer.
 */
export async function createProductService(productData, model = productsModel) {
  return await model.createProduct(productData);
}

/**
 * Deletes a product by ID from the data layer.
 */
export async function deleteProductService(id, model = productsModel) {
  return await model.deleteProduct(id);
}


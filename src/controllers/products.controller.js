import * as productsService from '../services/products.service.js';

/**
 * Handles GET /api/products - returns all products.
 */
export async function getAllProducts(req, res, service = productsService) {
  try {
    const products = await service.getAllProductsService();
    return res.status(200).json(products);
  } catch (error) {
    return res.status(500).json({
      error: 'Error interno al obtener los productos.',
      details: error.message,
    });
  }
}

/**
 * Handles GET /api/products/:id - returns a single product by ID.
 */
export async function getProductById(req, res, service = productsService) {
  const { id } = req.params;
  if (!id || !id.trim()) {
    return res.status(400).json({ error: 'El ID del producto es requerido.' });
  }

  try {
    const product = await service.getProductByIdService(id);
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }
    return res.status(200).json(product);
  } catch (error) {
    return res.status(500).json({
      error: 'Error interno al obtener el producto.',
      details: error.message,
    });
  }
}

/**
 * Handles POST /api/products/create - creates a new product in Firestore.
 */
export async function createProduct(req, res, service = productsService) {
  const product = req.body;

  if (!product || typeof product !== 'object' || Array.isArray(product) || Object.keys(product).length === 0) {
    return res.status(400).json({ error: 'Los datos del producto son requeridos.' });
  }

  if (!product.name || typeof product.name !== 'string' || !product.name.trim()) {
    return res.status(400).json({ error: 'El nombre del producto (name) es requerido.' });
  }

  if (product.price !== undefined && (typeof product.price !== 'number' || Number.isNaN(product.price) || product.price < 0)) {
    return res.status(400).json({ error: 'El precio del producto (price) debe ser un número válido mayor o igual a 0.' });
  }

  try {
    const createdProduct = await service.createProductService(product);
    return res.status(201).json({
      message: 'Producto creado exitosamente.',
      product: createdProduct,
    });
  } catch (error) {
    return res.status(500).json({
      error: 'Error interno al crear el producto.',
      details: error.message,
    });
  }
}

/**
 * Handles DELETE /api/products/:id - deletes a product by ID.
 */
export async function deleteProduct(req, res, service = productsService) {
  const { id } = req.params;
  if (!id || !id.trim()) {
    return res.status(400).json({ error: 'El ID del producto es requerido.' });
  }

  try {
    const deleted = await service.deleteProductService(id);
    if (!deleted) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }
    return res.status(200).json({ message: 'Producto eliminado exitosamente.' });
  } catch (error) {
    return res.status(500).json({
      error: 'Error interno al eliminar el producto.',
      details: error.message,
    });
  }
}


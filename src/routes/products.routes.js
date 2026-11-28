import { Router } from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  deleteProduct,
} from '../controllers/products.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.get('/products', (req, res) => getAllProducts(req, res));
router.get('/products/:id', (req, res) => getProductById(req, res));
router.post('/products/create', authenticate, (req, res) => createProduct(req, res));
router.delete('/products/:id', authenticate, (req, res) => deleteProduct(req, res));

export default router;


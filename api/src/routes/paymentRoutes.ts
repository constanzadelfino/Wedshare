import { Router } from 'express';

import * as paymentController from '../controllers/paymentController';
import { requireAuth } from '../middlewares/requireAuth';

// Paquetes y pagos con Mercado Pago. El aviso de Mercado Pago no tiene sesión.
export const paymentRoutes = Router();

paymentRoutes.post('/webhook', paymentController.webhook);

paymentRoutes.get('/plans', requireAuth, paymentController.plans);
paymentRoutes.post('/checkout', requireAuth, paymentController.checkout);
paymentRoutes.post('/sync', requireAuth, paymentController.sync);

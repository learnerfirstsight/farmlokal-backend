import { Router } from 'express';
import {
  receiveWebhook,
  getWebhookStatus,
} from '@/controllers/webhookController';

const router = Router();

router.post('/', receiveWebhook);
router.get('/status', getWebhookStatus);

export default router;
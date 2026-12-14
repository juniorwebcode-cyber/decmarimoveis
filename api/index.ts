import 'dotenv/config';
import express from 'express';
import { createApiRouter } from '../server/createApiRouter.ts';

const app = express();
app.set('trust proxy', 1);
app.use(createApiRouter());

export default app;

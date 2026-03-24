import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(morgan('dev'));

// ── Health check del gateway
app.get('/health', (_req, res) => {
  res.json({ service: 'api-gateway', status: 'OK', timestamp: new Date() });
});

// ── Rutas proxy a los microservicios
const services = {
  '/api/auth':     process.env.AUTH_SERVICE_URL     || 'http://localhost:3001',
  '/api/products': process.env.PRODUCTS_SERVICE_URL || 'http://localhost:3002',
  '/api/orders':   process.env.ORDERS_SERVICE_URL   || 'http://localhost:3003',
  '/api/payments': process.env.PAYMENTS_SERVICE_URL || 'http://localhost:3004',
};

for (const [path, target] of Object.entries(services)) {
  app.use(
    path,
    createProxyMiddleware({
      target,
      changeOrigin: true,
    })
  );
}

// ── 404 para rutas no mapeadas
app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada en el gateway' });
});

// ── Manejo de errores global
app.use((err, _req, res, _next) => {
  console.error('[api-gateway] Error:', err.message);
  res.status(502).json({ error: 'Error en el gateway al comunicarse con el microservicio' });
});

app.listen(PORT, () => {
  console.log(`API Gateway corriendo en el puerto ${PORT}`);
  console.log('Rutas configuradas:');
  for (const [path, target] of Object.entries(services)) {
    console.log(`  ${path} -> ${target}`);
  }
});

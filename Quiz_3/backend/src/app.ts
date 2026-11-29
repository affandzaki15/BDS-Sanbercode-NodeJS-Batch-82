import express from 'express';
import gameRoutes from './routes/game.route.js';
import { notFound, errorHandler } from './middleware/error.middleware.js';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (_req, res) => {
  res.status(200).json({ message: 'Quiz 3 Games API is running' });
});

app.use('/game', gameRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

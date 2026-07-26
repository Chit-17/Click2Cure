import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { errorHandler } from './middlewares/error.js';

// Routers
import authRoutes from './routes/auth.routes.js';
import doctorRoutes from './routes/doctor.routes.js';
import patientRoutes from './routes/patient.routes.js';
import scheduleRoutes from './routes/schedule.routes.js';
import appointmentRoutes from './routes/appointment.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import hmsRoutes from './routes/hms.routes.js';
import workforceRoutes from './routes/workforce.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/hms', hmsRoutes);
app.use('/api/workforce', workforceRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Click2Cure API' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
import { createServer } from 'http';
import { initWebSocket } from './utils/websocket.js';

const server = createServer(app);
initWebSocket(server);

server.listen(PORT, () => {
  console.log(`Server is running in development mode on port ${PORT}`);
});

export default app;

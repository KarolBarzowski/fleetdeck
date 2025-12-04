import dotenv from 'dotenv';
dotenv.config();
import express, { NextFunction, Request, Response } from 'express';
import bodyParser from 'body-parser';
import https from 'https';
import cors from 'cors';
import fs from 'fs';
import mongoose from 'mongoose';
import { setupSwagger } from './docs/swagger';
import authRouter from './routes/authRoutes';
import usersRouter from './routes/usersRoutes';
import tenantsRouter from './routes/tenantsRoutes';
import employeesRouter from './routes/employeesRoutes';
import locationsRouter from './routes/locationsRoutes';
import departmentsRouter from './routes/departmentsRoutes';
import vehiclesRouter from './routes/vehiclesRoutes';
import reservationsRouter from './routes/reservationsRoutes';
import reportsRouter from './routes/reportsRoutes';
import insurancesRouter from './routes/insurancesRoutes';
import repairsRouter from './routes/repairsRoutes';
import carSharingRouter from './routes/carSharingRoutes';
import auditLogRouter from './routes/auditLogRoutes';
import notificationsRouter from './routes/notificationsRoutes';
import documentsRouter from './routes/documentsRoutes';
import session from 'express-session';
import passport from 'passport';

const app = express();
const port = 8080;

const password = encodeURIComponent(process.env.MONGODB_PASSWORD as string);
const uri =
  process.env.NODE_ENV === 'development'
    ? 'mongodb://127.0.0.1:27017/vehicle_management_db'
    : `mongodb+srv://admin:${password}@cluster0.gisgbzb.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

app.use(
  session({
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false,
      httpOnly: true,
      sameSite: 'lax',
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(
  cors({
    origin: ['https://localhost:5173', 'https://fleetdeck.netlify.app', 'http://localhost:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

app.use(bodyParser.json());

app.use('/auth', authRouter);
app.use('/users', usersRouter);
app.use('/tenants', tenantsRouter);
app.use('/employees', employeesRouter);
app.use('/locations', locationsRouter);
app.use('/departments', departmentsRouter);
app.use('/vehicles', vehiclesRouter);
app.use('/reservations', reservationsRouter);
app.use('/reports', reportsRouter);
app.use('/insurances', insurancesRouter);
app.use('/repairs', repairsRouter);
app.use('/car-sharing', carSharingRouter);
app.use('/audit-logs', auditLogRouter);
app.use('/notifications', notificationsRouter);
app.use('/documents', documentsRouter);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  console.error(err.message, err.stack);
  res.status(statusCode).json({ message: err.message });

  return;
});

setupSwagger(app);

mongoose
  .connect(uri)
  .then(async () => {
    console.log('🚀 Connected to MongoDB');

    const { checkAllNotifications } = await import('./jobs/notificationChecker');
    
    checkAllNotifications().catch(console.error);
    
    setInterval(() => {
      checkAllNotifications().catch(console.error);
    }, 60 * 60 * 1000);

    if (process.env.NODE_ENV === 'development') {
      https
        .createServer(
          {
            key: fs.readFileSync(process.env.PRIVATE_KEY_PATH as string),
            cert: fs.readFileSync(process.env.PUBLIC_CERT_PATH as string),
          },
          app
        )
        .listen(port, () => {
          console.log(
            `Server is running at https://localhost:${port} on mode ${process.env.NODE_ENV}`
          );
        });
    } else {
      app.listen(port, () => {
        console.log(
          `Server is running at http://localhost:${port} on mode ${process.env.NODE_ENV}`
        );
      });
    }
  })
  .catch((err) => console.error('❌ MongoDB connection error:', err));

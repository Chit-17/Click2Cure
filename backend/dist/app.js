"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_js_1 = require("./config/db.js");
const error_js_1 = require("./middlewares/error.js");
// Routers
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const doctor_routes_js_1 = __importDefault(require("./routes/doctor.routes.js"));
const patient_routes_js_1 = __importDefault(require("./routes/patient.routes.js"));
const schedule_routes_js_1 = __importDefault(require("./routes/schedule.routes.js"));
const appointment_routes_js_1 = __importDefault(require("./routes/appointment.routes.js"));
const dashboard_routes_js_1 = __importDefault(require("./routes/dashboard.routes.js"));
const hms_routes_js_1 = __importDefault(require("./routes/hms.routes.js"));
const workforce_routes_js_1 = __importDefault(require("./routes/workforce.routes.js"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Connect to MongoDB
(0, db_js_1.connectDB)();
// Middlewares
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_routes_js_1.default);
app.use('/api/doctors', doctor_routes_js_1.default);
app.use('/api/patients', patient_routes_js_1.default);
app.use('/api/schedules', schedule_routes_js_1.default);
app.use('/api/appointments', appointment_routes_js_1.default);
app.use('/api/dashboard', dashboard_routes_js_1.default);
app.use('/api/hms', hms_routes_js_1.default);
app.use('/api/workforce', workforce_routes_js_1.default);
// Health check endpoint
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Click2Cure API' });
});
// Error handling middleware
app.use(error_js_1.errorHandler);
// Start server
const http_1 = require("http");
const websocket_js_1 = require("./utils/websocket.js");
const server = (0, http_1.createServer)(app);
(0, websocket_js_1.initWebSocket)(server);
server.listen(PORT, () => {
    console.log(`Server is running in development mode on port ${PORT}`);
});
exports.default = app;

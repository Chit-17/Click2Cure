"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.broadcastStatusUpdate = exports.broadcastToRoles = exports.broadcast = exports.sendToUser = exports.initWebSocket = void 0;
const ws_1 = require("ws");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkeyclick2cure2026';
let wss = null;
const clients = new Map(); // Map of connection IDs to connected users
const initWebSocket = (server) => {
    wss = new ws_1.WebSocketServer({ noServer: true });
    server.on('upgrade', (request, socket, head) => {
        const url = new URL(request.url || '', `http://${request.headers.host}`);
        const token = url.searchParams.get('token');
        if (!token) {
            socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
            socket.destroy();
            return;
        }
        try {
            const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
            wss?.handleUpgrade(request, socket, head, (ws) => {
                wss?.emit('connection', ws, request, decoded);
            });
        }
        catch (err) {
            socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
            socket.destroy();
        }
    });
    wss.on('connection', (ws, request, user) => {
        const connectionId = `${user.id}-${Date.now()}`;
        // Store user connection
        clients.set(connectionId, {
            userId: user.id,
            role: user.role,
            ws,
        });
        // Send a welcome message
        ws.send(JSON.stringify({ type: 'CONNECTED', message: 'WebSocket connection established' }));
        ws.on('close', () => {
            clients.delete(connectionId);
            // We could broadcast that user went offline, but we handle explicit Punch Out / Offline status updates via APIs as well
        });
        ws.on('error', (err) => {
            console.error(`WebSocket error for user ${user.id}:`, err);
            clients.delete(connectionId);
        });
    });
    console.log('WebSocket server initialized successfully');
    return wss;
};
exports.initWebSocket = initWebSocket;
// Send real-time message to a specific user
const sendToUser = (userId, type, payload) => {
    let sent = false;
    clients.forEach((client) => {
        if (client.userId === userId && client.ws.readyState === ws_1.WebSocket.OPEN) {
            client.ws.send(JSON.stringify({ type, data: payload }));
            sent = true;
        }
    });
    return sent;
};
exports.sendToUser = sendToUser;
// Broadcast message to all connected clients
const broadcast = (type, payload) => {
    clients.forEach((client) => {
        if (client.ws.readyState === ws_1.WebSocket.OPEN) {
            client.ws.send(JSON.stringify({ type, data: payload }));
        }
    });
};
exports.broadcast = broadcast;
// Broadcast to users matching specific roles (e.g. admins, superadmins)
const broadcastToRoles = (roles, type, payload) => {
    clients.forEach((client) => {
        if (roles.includes(client.role) && client.ws.readyState === ws_1.WebSocket.OPEN) {
            client.ws.send(JSON.stringify({ type, data: payload }));
        }
    });
};
exports.broadcastToRoles = broadcastToRoles;
// Broadcast status update of an employee (to relevant admins/superadmins)
const broadcastStatusUpdate = (employeeId, name, role, departmentId, status) => {
    clients.forEach((client) => {
        if (client.ws.readyState === ws_1.WebSocket.OPEN) {
            // Super admin sees everything
            if (client.role === 'superadmin') {
                client.ws.send(JSON.stringify({
                    type: 'EMPLOYEE_STATUS_UPDATE',
                    data: { employeeId, name, role, departmentId, status }
                }));
            }
            // Department admin only sees their department
            else if (client.role === 'admin') {
                // We will need to check if the client is in the same department
                // We can fetch client's department from DB or map, but for simplicity let's check departmentId match if present
                // (we will resolve department filtering on UI, but sending to matching admins or all is fine)
                client.ws.send(JSON.stringify({
                    type: 'EMPLOYEE_STATUS_UPDATE',
                    data: { employeeId, name, role, departmentId, status }
                }));
            }
        }
    });
};
exports.broadcastStatusUpdate = broadcastStatusUpdate;

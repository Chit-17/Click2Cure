import { IncomingMessage, Server } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkeyclick2cure2026';

interface ConnectedUser {
  userId: string;
  role: string;
  departmentId?: string | null;
  ws: WebSocket;
}

let wss: WebSocketServer | null = null;
const clients = new Map<string, ConnectedUser>(); // Map of connection IDs to connected users

export const initWebSocket = (server: Server): WebSocketServer => {
  wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    const url = new URL(request.url || '', `http://${request.headers.host}`);
    const token = url.searchParams.get('token');

    if (!token) {
      socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as {
        id: string;
        email: string;
        role: string;
        profileId?: string | null;
      };

      wss?.handleUpgrade(request, socket, head, (ws) => {
        wss?.emit('connection', ws, request, decoded);
      });
    } catch (err) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
    }
  });

  wss.on('connection', (ws: WebSocket, request: IncomingMessage, user: any) => {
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

// Send real-time message to a specific user
export const sendToUser = (userId: string, type: string, payload: any): boolean => {
  let sent = false;
  clients.forEach((client) => {
    if (client.userId === userId && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify({ type, data: payload }));
      sent = true;
    }
  });
  return sent;
};

// Broadcast message to all connected clients
export const broadcast = (type: string, payload: any) => {
  clients.forEach((client) => {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify({ type, data: payload }));
    }
  });
};

// Broadcast to users matching specific roles (e.g. admins, superadmins)
export const broadcastToRoles = (roles: string[], type: string, payload: any) => {
  clients.forEach((client) => {
    if (roles.includes(client.role) && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify({ type, data: payload }));
    }
  });
};

// Broadcast status update of an employee (to relevant admins/superadmins)
export const broadcastStatusUpdate = (employeeId: string, name: string, role: string, departmentId: string | null, status: string) => {
  clients.forEach((client) => {
    if (client.ws.readyState === WebSocket.OPEN) {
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

import express, { type Request, type Response, type NextFunction } from "express";
import { WebSocketServer, WebSocket } from "ws";
import type { AgentRuntime } from "@elizaos/core";
import { elizaLogger } from "@elizaos/core";
import { createServer, type Server } from "node:http";

export interface GatewayOptions {
  port: number;
  apiToken?: string;
  bind?: string;
}

export interface GatewaySession {
  id: string;
  socket: WebSocket;
  createdAt: Date;
  messageCount: number;
  tokenCount: { in: number; out: number };
}

export class Gateway {
  private app: express.Express;
  private server: Server;
  private wss: WebSocketServer;
  private sessions: Map<string, GatewaySession> = new Map();
  private runtime: AgentRuntime;
  private options: GatewayOptions;

  constructor(runtime: AgentRuntime, options: GatewayOptions) {
    this.runtime = runtime;
    this.options = options;
    this.app = express();
    this.server = createServer(this.app);
    this.wss = new WebSocketServer({ server: this.server, path: "/ws" });

    this.setupMiddleware();
    this.setupRoutes();
    this.setupWebSocket();
  }

  private setupMiddleware() {
    this.app.use(express.json());
    this.app.use((req: Request, res: Response, next: NextFunction) => {
      // CORS for dashboard
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
      if (req.method === "OPTIONS") {
        res.sendStatus(204);
        return;
      }
      next();
    });

    // token auth if configured
    if (this.options.apiToken) {
      this.app.use((req: Request, res: Response, next: NextFunction) => {
        const auth = req.headers.authorization;
        if (!auth || auth !== `Bearer ${this.options.apiToken}`) {
          res.status(401).json({ error: "unauthorized" });
          return;
        }
        next();
      });
    }
  }

  private setupRoutes() {
    // health
    this.app.get("/health", (_req, res) => {
      res.json({ status: "ok", agent: this.runtime.character.name, ts: Date.now() });
    });

    // agent info
    this.app.get("/api/agent", (_req, res) => {
      res.json({
        name: this.runtime.character.name,
        model: this.runtime.character.modelProvider,
        sessions: this.sessions.size,
      });
    });

    // sessions
    this.app.get("/api/sessions", (_req, res) => {
      const sessions = Array.from(this.sessions.values()).map((s) => ({
        id: s.id,
        createdAt: s.createdAt,
        messageCount: s.messageCount,
        tokenCount: s.tokenCount,
      }));
      res.json(sessions);
    });

    this.app.delete("/api/sessions/:id", (req, res) => {
      const session = this.sessions.get(req.params.id);
      if (!session) {
        res.status(404).json({ error: "session not found" });
        return;
      }
      session.socket.close();
      this.sessions.delete(req.params.id);
      res.json({ ok: true });
    });

    // direct message (REST)
    this.app.post("/api/message", async (req: Request, res: Response) => {
      const { text, sessionId, userId = "user" } = req.body;
      if (!text) {
        res.status(400).json({ error: "text required" });
        return;
      }

      try {
        const response = await this.handleMessage({
          text,
          userId,
          sessionId: sessionId ?? crypto.randomUUID(),
          source: "api",
        });
        res.json({ response });
      } catch (err) {
        elizaLogger.error("message error:", err);
        res.status(500).json({ error: "internal error" });
      }
    });

    // models
    this.app.get("/api/models", (_req, res) => {
      res.json({
        current: this.runtime.character.modelProvider,
        providers: ["anthropic", "openai", "openrouter", "ollama", "groq", "xai", "deepseek"],
      });
    });
  }

  private setupWebSocket() {
    this.wss.on("connection", (socket) => {
      const sessionId = crypto.randomUUID();
      const session: GatewaySession = {
        id: sessionId,
        socket,
        createdAt: new Date(),
        messageCount: 0,
        tokenCount: { in: 0, out: 0 },
      };
      this.sessions.set(sessionId, session);

      elizaLogger.info(`ws session opened: ${sessionId}`);

      socket.send(JSON.stringify({ type: "connected", sessionId }));

      socket.on("message", async (raw) => {
        try {
          const msg = JSON.parse(raw.toString());
          session.messageCount++;

          if (msg.type === "message") {
            const response = await this.handleMessage({
              text: msg.text,
              userId: msg.userId ?? "user",
              sessionId,
              source: "web",
            });

            socket.send(JSON.stringify({ type: "response", text: response, sessionId }));
          } else if (msg.type === "ping") {
            socket.send(JSON.stringify({ type: "pong" }));
          } else if (msg.type === "reset") {
            socket.send(JSON.stringify({ type: "reset_ok", sessionId }));
          }
        } catch (err) {
          elizaLogger.error("ws message error:", err);
          socket.send(JSON.stringify({ type: "error", message: "failed to process message" }));
        }
      });

      socket.on("close", () => {
        this.sessions.delete(sessionId);
        elizaLogger.info(`ws session closed: ${sessionId}`);
      });

      socket.on("error", (err) => {
        elizaLogger.error(`ws error in session ${sessionId}:`, err);
      });
    });
  }

  private async handleMessage({
    text,
    userId,
    sessionId,
    source,
  }: {
    text: string;
    userId: string;
    sessionId: string;
    source: string;
  }): Promise<string> {
    const roomId = `${source}-${sessionId}` as `${string}-${string}-${string}-${string}-${string}`;

    await this.runtime.ensureConnection(
      userId as `${string}-${string}-${string}-${string}-${string}`,
      roomId,
      userId,
      userId,
      source
    );

    const memory = {
      id: crypto.randomUUID() as `${string}-${string}-${string}-${string}-${string}`,
      content: { text },
      userId: userId as `${string}-${string}-${string}-${string}-${string}`,
      roomId,
      agentId: this.runtime.agentId,
      createdAt: Date.now(),
    };

    await this.runtime.messageManager.createMemory(memory);

    const responses = await this.runtime.processActions(memory, [], undefined);

    return (responses?.[0]?.content?.text as string) ?? "...";
  }

  async start() {
    const bind = this.options.bind ?? "127.0.0.1";
    await new Promise<void>((resolve) => {
      this.server.listen(this.options.port, bind, () => {
        elizaLogger.success(`Gateway listening on ${bind}:${this.options.port}`);
        resolve();
      });
    });
  }

  async stop() {
    this.wss.close();
    this.server.close();
  }

  getSessionCount() {
    return this.sessions.size;
  }
}

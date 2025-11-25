import { parse } from "node:url";
import {
	createServer,
	Server,
	IncomingMessage,
	ServerResponse,
} from "node:http";
import next from "next";
import { WebSocket, WebSocketServer } from "ws";
import { Socket } from "node:net";

const nextApp = next({ dev: process.env.NODE_ENV !== "production" });
const handle = nextApp.getRequestHandler();
const clients: Set<WebSocket> = new Set();

nextApp.prepare().then(() => {
	const server: Server = createServer(
		(req: IncomingMessage, res: ServerResponse) => {
			handle(req, res, parse(req.url || "", true));
		}
	);

	const wss = new WebSocketServer({ noServer: true });

	wss.on("connection", (ws: WebSocket, _req: any) => {
		clients.add(ws);
		console.log("New client connected");

		ws.on("message", (message: Buffer, isBinary: boolean) => {
			try {
				const data = JSON.parse(message.toString());
				console.log("Parsed data:", data);

				if (data.type === "controlPdf") {
					console.log(
						`Received PDF control command: ${data.pdfIndex}`
					);
					clients.forEach((client) => {
						if (
							client.readyState === WebSocket.OPEN &&
							client !== ws
						) {
							console.log(
								"Sending PDF control command to client"
							);
							client.send(
								JSON.stringify({
									type: "controlPdf",
									pdfIndex: data.pdfIndex,
								})
							);
						}
					});
					return;
				} else if (data.type === "init") {
					console.log("Client initialized");
					ws.send(
						JSON.stringify({
							id: Date.now(),
							text: "Hey there! I'm your task management assistant. Could you please tell me the event you'd like to schedule? Try to be as detailed as possible in your command so we can get things out quickly",
							sender: "ai",
						})
					);
					setTimeout(() => {
						ws.send(
							JSON.stringify({
								id: Date.now(),
								text: "Also, would you like me to automatically add all your upcoming events to your Google Calendar?",
								sender: "ai",
							})
						);
					}, 1000);

					clients.forEach((client) => {
						if (
							client.readyState === WebSocket.OPEN &&
							client !== ws
						) {
							client.send(
								JSON.stringify({
									type: "info",
									text: "A new user has joined the chat.",
								})
							);
						}
					});
					return;
				} else if (data.type === "ping") {
					console.log("Received ping event");
					return;
				} else {
					console.log("Broadcasting message to other clients");
					clients.forEach((client) => {
						if (
							client.readyState === WebSocket.OPEN &&
							client !== ws
						) {
							client.send(JSON.stringify(data));
						}
					});
				}
			} catch (error) {
				console.error("Error handling message:", error);
			}
		});

		ws.on("close", () => {
			clients.delete(ws);
			console.log("Client disconnected");
		});
	});

	server.on(
		"upgrade",
		(req: IncomingMessage, socket: Socket, head: Buffer) => {
			const { pathname } = parse(req.url || "/", true);

			if (pathname === "/_next/webpack-hmr") {
				nextApp.getUpgradeHandler()(req, socket, head);
			}

			if (pathname === "/api/ws") {
				wss.handleUpgrade(req, socket, head, (ws: any) => {
					wss.emit("connection", ws, req);
				});
			}
		}
	);

	server.listen(3000);
	console.log("Server listening on port 3000");
});

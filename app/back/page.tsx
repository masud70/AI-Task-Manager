"use client";
import { useEffect, useRef, useState } from "react";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type chatType = {
	[key: string]: { id: number; message: string }[];
};

export default function Page() {
	const [tone, setTone] = useState<string>("Select Tone");
	const [message, setMessage] = useState<string>("");
	const [newMessage, setNewMessage] = useState<string>("");
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const [file, setFile] = useState<File | null>(null);
	const wsRef = useRef<WebSocket | null>(null);
	const [chats, setChats] = useState<chatType>({
		positive: [
			{ id: 1, message: "Hello! How are you?" },
			{ id: 2, message: "What's the weather like today?" },
			{ id: 3, message: "Tell me a joke." },
			{ id: 4, message: "Can you help me with my homework?" },
			{ id: 5, message: "What is the capital of France?" },
		],
		negative: [
			{ id: 1, message: "I hate you." },
			{ id: 2, message: "You're useless." },
			{ id: 3, message: "This is the worst service ever." },
			{ id: 4, message: "Why do I even bother?" },
			{ id: 5, message: "You're a terrible assistant." },
			{ id: 6, message: "I can't stand this." },
		],
	});

	useEffect(() => {
		const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
		const ws = new WebSocket(`${protocol}//${window.location.host}/api/ws`);
		wsRef.current = ws;

		ws.onopen = () => {
			console.log("WebSocket connection opened");
		};

		ws.onclose = () => {
			console.log("WebSocket connection closed");
		};

		ws.onmessage = (event) => {
			console.log("Received message:", event.data);
			setMessage(event.data);
		};

		return () => {
			if (wsRef.current) {
				wsRef.current.close();
			}
		};
	}, []);

	const sendMessage = (text: string) => {
		if (!text.trim() || isLoading) return;

		try {
			setIsLoading(true);
			if (wsRef.current?.readyState === WebSocket.OPEN) {
				wsRef.current.send(text);
			}
		} catch (e) {
			console.error("WebSocket send error:", e);
		} finally {
			setMessage("");
			setIsLoading(false);
		}
	};

	const fileUpload = async () => {
		if (!file) return;
		try {
			const text = await file.text();
			const lines = text.trim().split(/[\r\n]+/);
			if (lines.length < 2) {
				console.error(
					"CSV must have a header row and at least one data row"
				);
				return;
			}

			// Header: tone names
			const headers = splitCsvLine(lines[0])
				.map((h) => h.trim())
				.filter(Boolean);
			if (headers.length === 0) {
				console.error("No tone names found in header");
				return;
			}

			// Initialize tone -> messages[]
			const temp: { [tone: string]: string[] } = {};
			setTone(headers[0]);
			headers.forEach((tone) => {
				temp[tone] = [];
			});

			// Collect messages per tone (column-wise)
			for (let i = 1; i < lines.length; i++) {
				const rowValues = splitCsvLine(lines[i]);
				headers.forEach((tone, colIndex) => {
					const cell = (rowValues[colIndex] ?? "").trim();
					if (cell) {
						temp[tone].push(cell);
					}
				});
			}

			// Convert to { id, message }[], ids start from 1 for each tone
			const nextChats: chatType = {};
			Object.entries(temp).forEach(([tone, messages]) => {
				if (messages.length > 0) {
					nextChats[tone] = messages.map((msg, idx) => ({
						id: idx + 1,
						message: msg,
					}));
				}
			});
			setChats(nextChats);
			setFile(null);
		} catch (err) {
			console.error("Error processing CSV:", err);
		}
	};

	return (
		<div className="w-full h-screen text-center bg-gray-300 text-gray-800 p-2">
			<h1 className="text-4xl font-bold border-b border-gray-400 pb-2">
				Control Chats
			</h1>
			<div>
				<table className="w-full mt-4 border-collapse border">
					<thead>
						<tr>
							<th colSpan={3} className={`font-semibold p-1 ${message.trim() && 'bg-green-200'}`}>
								{message
									? message
									: "Waiting for user prompts..."}
							</th>
						</tr>
						<tr className="bg-gray-400 border w-[100%] text-center">
							<th className="border p-2 w-[10%]">ID</th>
							<th className="p-2 flex-1">Actions</th>
							<th className="w-[150px] border">
								<DropdownMenu>
									<DropdownMenuTrigger>
										{tone.charAt(0).toUpperCase() +
											tone.slice(1)}
									</DropdownMenuTrigger>
									<DropdownMenuContent>
										{Object.keys(chats).map((t) => (
											<DropdownMenuItem
												key={t}
												onClick={() => setTone(t)}
											>
												{t.charAt(0).toUpperCase() +
													t.slice(1)}
											</DropdownMenuItem>
										))}
									</DropdownMenuContent>
								</DropdownMenu>
							</th>
						</tr>
					</thead>
					<tbody className="border max-h-[70vh] overflow-y-auto">
						{chats[tone] ? (
							chats[tone].map(
								(chat: { id: number; message: string }) => (
									<tr key={chat.id}>
										<td className="border p-1">
											{chat.id}
										</td>
										<td className="border p-1">
											{chat.message}
										</td>
										<td className="py-1 border">
											<Button
												onClick={() =>
													sendMessage(chat.message)
												}
												className="py-0 px-8 cursor-pointer"
											>
												Send
											</Button>
										</td>
									</tr>
								)
							)
						) : (
							<tr>
								<td
									colSpan={3}
									className="text-center w-full p-4 border"
								>
									No messages available.
								</td>
							</tr>
						)}
						{chats[tone] && (
							<tr>
								<td className="border p-1">
									{chats[tone].length + 1}
								</td>
								<td className="border p-1">
									<Textarea
										placeholder="Type new message..."
										value={newMessage}
										onChange={(e) =>
											setNewMessage(e.target.value)
										}
									/>
								</td>
								<td className="py-1 border">
									<Button
										onClick={() => {
											sendMessage(newMessage);
											if (!newMessage.trim()) return;
											setChats((pre) => {
												return {
													...pre,
													[tone]: [
														...pre[tone],
														{
															id:
																pre[tone]
																	.length + 1,
															message: newMessage,
														},
													],
												};
											});
											setNewMessage("");
										}}
										className="py-0 px-8 cursor-pointer"
									>
										Send
									</Button>
								</td>
							</tr>
						)}
						<tr>
							<td colSpan={2} className="p-2 border">
								<Input
									id="file"
									accept=".csv"
									type="file"
									onChange={(e) =>
										setFile(e.target.files?.[0] || null)
									}
								/>
							</td>
							<td>
								<Button
									onClick={fileUpload}
									className="py-0 px-8 cursor-pointer bg-green-600"
								>
									Upload
								</Button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	);
}
function splitCsvLine(line: string): string[] {
	const result: string[] = [];
	let current = "";
	let inQuotes = false;

	for (let i = 0; i < line.length; i++) {
		const ch = line[i];

		if (ch === '"') {
			if (inQuotes && line[i + 1] === '"') {
				current += '"';
				i++;
			} else {
				inQuotes = !inQuotes;
			}
		} else if (ch === "," && !inQuotes) {
			result.push(current);
			current = "";
		} else {
			current += ch;
		}
	}
	result.push(current);

	return result;
}

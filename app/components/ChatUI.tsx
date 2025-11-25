"use client";

import { useState, useRef, useEffect, FormEvent } from "react";
import ReactMarkdown from "react-markdown"; // Import the markdown renderer
import UpcomingEvents from "./UpcomingEvents";
import Image from "next/image";
import { Microphone } from "@mynaui/icons-react";

// Define the type for a single message
type Message = {
	id: number;
	text: string;
	sender: "user" | "ai";
};

export default function ChatUI() {
	const [messages, setMessages] = useState<Message[]>([]);
	const [isLoading, setIsLoading] = useState<boolean>(false);
	const chatContainerRef = useRef<HTMLDivElement>(null);
	const [newMessage, setNewMessage] = useState("");
	const [pdfUrl, setPdfUrl] = useState<string[]>([
		"https://www.rd.usda.gov/sites/default/files/pdf-sample_0.pdf",
	]);
	const [pdfIndex, setPdfIndex] = useState<number>(-1);
	const wsRef = useRef<WebSocket | null>(null);

	useEffect(() => {
		const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
		const ws = new WebSocket(`${protocol}//${window.location.host}/api/ws`);
		wsRef.current = ws;

		ws.onopen = () => {
			console.log("WebSocket connection opened");
			ws.send(JSON.stringify({ type: "init" }));
		};

		ws.onclose = () => {
			console.log("WebSocket connection closed");
		};

		ws.onmessage = (event) => {
			setIsLoading(false);
			const data = JSON.parse(event.data);
			console.log("Received data:", data);
			if (data.type === "controlPdf") {
				console.log(`Controlling PDF to index: ${data.pdfIndex}`);
				setPdfIndex(data.pdfIndex);
				ws.send(
					JSON.stringify({
						type: "ack",
						text: `PDF index ${data.pdfIndex} received by the user.`,
					})
				);
				return;
			}
			setMessages((prevMessages) => [
				...prevMessages,
				{
					id: data.id ? data.id : Date.now(),
					text: data.text ? data.text : "No data received",
					sender: data.sender ? data.sender : "ai",
				},
			]);
		};

		return () => {
			if (wsRef.current) {
				wsRef.current.close();
			}
		};
	}, []);

	// Automatically scroll to the bottom when messages change
	useEffect(() => {
		if (chatContainerRef.current) {
			chatContainerRef.current.scrollTop =
				chatContainerRef.current.scrollHeight;
		}
	}, [messages]);

	// Handle form submission and call the n8n webhook
	const sendMessage = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!newMessage.trim() || isLoading) return;

		const userMessage: Message = {
			id: Date.now(),
			text: newMessage,
			sender: "user",
		};
		setMessages((prevMessages) => [...prevMessages, userMessage]);

		try {
			setIsLoading(true);
			if (wsRef.current?.readyState === WebSocket.OPEN) {
				wsRef.current.send(JSON.stringify(userMessage));
			}
		} catch (e) {
			console.error("WebSocket send error:", e);
		} finally {
			setNewMessage("");
			setTimeout(() => {
				setIsLoading(false);
			}, 60 * 1000);
		}

		// try {
		// 	const response = await fetch("http://localhost:5678/webhook/chat", {
		// 		method: "POST",
		// 		headers: {
		// 			"Content-Type": "application/json",
		// 		},
		// 		body: JSON.stringify({ message: messageToSend }),
		// 	});

		// 	if (!response.ok) {
		// 		throw new Error(
		// 			`Network response was not ok: ${response.statusText}`
		// 		);
		// 	}

		// 	const data = await response.json();

		// 	if (!data.output) {
		// 		throw new Error("Invalid response format from the server.");
		// 	}

		// 	const aiResponse: Message = {
		// 		id: Date.now() + 1,
		// 		text: data.output, // The markdown text from the AI
		// 		sender: "ai",
		// 	};
		// 	setMessages((prevMessages) => [...prevMessages, aiResponse]);
		// } catch (error) {
		// 	console.error("Failed to fetch from n8n:", error);
		// 	const errorMessage: Message = {
		// 		id: Date.now() + 1,
		// 		text: "Sorry, something went wrong. Please try again.",
		// 		sender: "ai",
		// 	};
		// 	setMessages((prevMessages) => [...prevMessages, errorMessage]);
		// } finally {
		// 	setIsLoading(false);
		// }
	};

	return (
		<>
			<style jsx global>{`
				@keyframes bounce-wave {
					0%,
					100% {
						transform: translateY(0);
					}
					50% {
						transform: translateY(-10px);
					}
				}
			`}</style>

			<div className="flex flex-col h-screen bg-gray-900 text-white">
				<header className="bg-gray-800 shadow-md p-4 flex justify-center items-center border-b-2 border-gray-700">
					<Image
						src="/logo2.png"
						alt="Logo"
						width={43}
						height={43}
						className="inline-block mr-3"
					/>
					<h1 className="text-xl font-bold text-center">
						Personal AI Task Manager
					</h1>
				</header>
				<div className="w-full flex h-full">
					<div className="w-[100%] sm:w-[60%] border-r-2 border-gray-700 flex flex-col">
						<div
							ref={chatContainerRef}
							className="overflow-y-auto p-5 space-y-3 h-[80vh]"
						>
							{messages.map((message) => (
								<div
									key={message.id}
									className={`flex ${
										message.sender === "user"
											? "justify-end"
											: "justify-start"
									}`}
								>
									<div
										className={`max-w-[90%] lg:max-w-[90%] px-4 py-2 rounded-2xl ${
											message.sender === "user"
												? "bg-blue-600 rounded-br-none"
												: "bg-gray-700 rounded-bl-none"
										}`}
									>
										{message.sender === "ai" ? (
											// Render markdown for AI messages
											<article className="prose prose-sm prose-invert max-w-none">
												<ReactMarkdown>
													{message.text}
												</ReactMarkdown>
											</article>
										) : (
											// Render plain text for user messages
											<p className="text-sm">
												{message.text}
											</p>
										)}
									</div>
								</div>
							))}
							{isLoading && (
								<div className="flex justify-start">
									<div className="bg-gray-700 rounded-2xl rounded-bl-none px-4 py-2">
										<div className="flex items-end justify-center space-x-1 h-5">
											<div className="w-2 h-2 bg-gray-400 rounded-full animate-[bounce-wave_1s_ease-in-out_infinite]"></div>
											<div className="w-2 h-2 bg-gray-400 rounded-full animate-[bounce-wave_1s_ease-in-out_infinite] [animation-delay:0.2s]"></div>
											<div className="w-2 h-2 bg-gray-400 rounded-full animate-[bounce-wave_1s_ease-in-out_infinite] [animation-delay:0.4s]"></div>
										</div>
									</div>
								</div>
							)}
						</div>

						<div className="p-3 bg-gray-800 flex justify-around h-[9vh]">
							<form
								onSubmit={sendMessage}
								className="flex items-center space-x-2 w-full"
							>
								<input
									type="text"
									value={newMessage}
									onChange={(e) =>
										setNewMessage(e.target.value)
									}
									placeholder="Chat with AI assistant ..."
									className="flex-1 p-2 bg-gray-700 border border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
									autoComplete="off"
								/>
								{newMessage.trim() ? (
									<button
										type="submit"
										disabled={
											isLoading || !newMessage.trim()
										}
										className="p-2 bg-blue-600 rounded-xl hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 transition-colors"
									>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											className="h-6 w-6"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M5 10l7-7m0 0l7 7m-7-7v18"
											/>
										</svg>
									</button>
								) : (
									<Microphone
										onClick={() => {
											alert(
												"This functionality is not implemented yet. Comming soon! Stay tuned..."
											);
										}}
										className="border rounded-full h-10 w-10 p-1 bg-blue-100/15"
									/>
								)}
							</form>
						</div>
					</div>
					<div className="hidden sm:block w-[40%]">
						{/* <UpcomingEvents /> */}
						{pdfIndex >= 0 && (
							<embed
								src={`./pdf/${pdfIndex}.pdf`}
								type="application/pdf"
								className="w-full h-full"
							/>
						)}
					</div>
				</div>
			</div>
		</>
	);
}

"use client";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Page() {
  const [tone, setTone] = useState("positive");
  const chats = {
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
              <th colSpan={2} className="font-semibold p-1">
                Waiting for user prompts...
              </th>
            </tr>
            <tr className="bg-gray-400 border w-[100%]">
              <th className="border p-2 w-[10%]">ID</th>
              <th className="p-2 w-[100%] flex">
                <div className="w-[10%]"></div>
                <div className="w-[80%]">Actions</div>
                <div className="w-[10%]">
                  <DropdownMenu>
                    <DropdownMenuTrigger>
                      Tone: {tone.charAt(0).toUpperCase() + tone.slice(1)}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {["positive", "negative"].map((t) => (
                        <DropdownMenuItem key={t} onClick={() => setTone(t)}>
                          {t.charAt(0).toUpperCase() + t.slice(1)}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="border max-h-[70vh] overflow-y-auto">
            {chats[tone].map((chat) => (
              <tr key={chat.id}>
                <td className="border p-1">{chat.id}</td>
                <td className="border p-1">{chat.message}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

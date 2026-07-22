"use client";

import React from "react";
import { ChatInterface } from "@/components/chat-interface";

export default function HomePage() {
  return (
    <ChatInterface
      chatTitle="New Mobile Dev Chat"
      initialMessages={[]}
    />
  );
}

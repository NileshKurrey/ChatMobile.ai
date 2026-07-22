"use client";

import React, { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Sidebar } from "@/components/sidebar";
import { VoiceInterface } from "@/components/voice-interface";
import { useUI } from "@/store/use-ui-store";

export function RootLayoutClient({ children }: { children: React.ReactNode }) {
  const { isVoiceMode, isMobileSidebarOpen, closeMobileSidebar } = useUI();
  
  // Create client-stable QueryClient instance
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute stale time to cache chats
            refetchOnWindowFocus: false, // Prevents aggressive refetching
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-zinc-950">
        {/* Mobile Backdrop */}
        {isMobileSidebarOpen && (
          <div
            onClick={closeMobileSidebar}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs md:hidden"
          />
        )}

        {/* Sidebar Component */}
        <Sidebar />

        {/* Main Content Viewport */}
        <div className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden">
          {isVoiceMode ? <VoiceInterface /> : children}
        </div>
      </div>
    </QueryClientProvider>
  );
}

"use client";

import React, { useState } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Menu,
  PhoneOff,
  Radio,
  Sliders,
  Sparkles,
  Zap,
} from "lucide-react";
import { useUI } from "@/store/use-ui-store";

type VoiceState = "listening" | "thinking" | "speaking" | "muted";

export function VoiceInterface() {
  const { toggleVoiceMode, openMobileSidebar } = useUI();

  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>("listening");
  const [selectedVoice, setSelectedVoice] = useState("Chai AI");
  const [showTranscript, setShowTranscript] = useState(true);

  // Mock Voice presets
  const voices = [
    { id: "Chai AI", label: "Chai AI (Technical)" },
    { id: "Sol", label: "Sol (Warm & Direct)" },
    { id: "Ember", label: "Ember (Fast Pace)" },
    { id: "Breeze", label: "Breeze (Gentle Tutor)" },
  ];

  // Cycle voice state on clicking orb for interactive UI preview
  const cycleState = () => {
    if (isMuted) {
      setIsMuted(false);
      setVoiceState("listening");
      return;
    }
    const states: VoiceState[] = ["listening", "thinking", "speaking"];
    const currentIndex = states.indexOf(voiceState);
    const nextState = states[(currentIndex + 1) % states.length];
    setVoiceState(nextState);
  };

  const handleMuteToggle = () => {
    if (isMuted) {
      setIsMuted(false);
      setVoiceState("listening");
    } else {
      setIsMuted(true);
      setVoiceState("muted");
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-100 relative overflow-hidden select-none">
      {/* Background Animated Gradient Glow Effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-900/20 rounded-full blur-3xl animate-pulse" />
        <div
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-3xl transition-all duration-700 ${
            voiceState === "speaking"
              ? "bg-emerald-600/15 scale-110"
              : voiceState === "thinking"
              ? "bg-indigo-600/15 scale-95"
              : voiceState === "muted"
              ? "bg-rose-950/15"
              : "bg-teal-600/10"
          }`}
        />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-teal-900/20 rounded-full blur-3xl animate-pulse" />
      </div>

      {/* 1. Header Navigation Bar */}
      <header className="h-16 px-4 sm:px-6 border-b border-zinc-800/80 bg-zinc-950/80 backdrop-blur flex items-center justify-between z-20 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={openMobileSidebar}
            className="md:hidden p-2 rounded-md text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-semibold text-sm tracking-tight text-white">
              chaiwithmobile.ai Voice Mode
            </span>
            <span className="hidden sm:inline-flex text-[10px] px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300 font-mono">
              ChatGPT Audio Mode
            </span>
          </div>
        </div>

        {/* Right Header Action: Close Voice View */}
        <div className="flex items-center gap-2">
          <button
            onClick={toggleVoiceMode}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition-colors cursor-pointer"
            title="Return to Text Chat"
          >
            <X className="w-4 h-4 text-zinc-400" />
            <span className="hidden sm:inline">Exit Voice Mode</span>
          </button>
        </div>
      </header>

      {/* 2. Main Voice Orb Display Area */}
      <main className="flex-1 flex flex-col items-center justify-between p-6 z-10 overflow-y-auto">
        {/* Top Status & Persona Selector */}
        <div className="flex flex-col items-center gap-3 mt-2">
          <div className="flex items-center gap-1.5 p-1 rounded-full bg-zinc-900/90 border border-zinc-800/90 shadow-inner">
            {voices.map((v) => (
              <button
                key={v.id}
                onClick={() => setSelectedVoice(v.id)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all cursor-pointer ${
                  selectedVoice === v.id
                    ? "bg-zinc-800 text-emerald-300 border border-emerald-500/30 shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {v.id}
              </button>
            ))}
          </div>

          <p className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>Interactive Hands-Free Audio Mentor</span>
          </p>
        </div>

        {/* Central ChatGPT-style Animated Glowing Voice Orb */}
        <div className="my-auto flex flex-col items-center justify-center relative group py-8">
          <button
            onClick={cycleState}
            className="relative focus:outline-none flex items-center justify-center cursor-pointer"
            title="Click to cycle voice state demo"
          >
            {/* Outer Concentric Animated Ring 3 */}
            <div
              className={`absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full border transition-all duration-700 ${
                voiceState === "speaking"
                  ? "border-emerald-500/40 animate-ping opacity-30"
                  : voiceState === "thinking"
                  ? "border-indigo-500/30 animate-spin opacity-20"
                  : voiceState === "muted"
                  ? "border-rose-500/20 opacity-10"
                  : "border-emerald-500/20 opacity-25"
              }`}
            />

            {/* Outer Concentric Animated Ring 2 */}
            <div
              className={`absolute w-60 h-60 sm:w-80 sm:h-80 rounded-full border transition-all duration-500 ${
                voiceState === "speaking"
                  ? "border-emerald-400/60 scale-105"
                  : voiceState === "thinking"
                  ? "border-indigo-400/50 scale-95"
                  : voiceState === "muted"
                  ? "border-rose-500/30"
                  : "border-teal-500/30 scale-100"
              }`}
            />

            {/* Glowing Aura Gradient Container */}
            <div
              className={`w-44 h-44 sm:w-56 sm:h-56 rounded-full flex items-center justify-center shadow-2xl transition-all duration-700 relative overflow-hidden ${
                voiceState === "speaking"
                  ? "bg-gradient-to-tr from-emerald-600 via-teal-400 to-emerald-200 shadow-emerald-500/50 scale-105"
                  : voiceState === "thinking"
                  ? "bg-gradient-to-tr from-indigo-600 via-purple-500 to-pink-400 shadow-purple-500/40 scale-95 animate-pulse"
                  : voiceState === "muted"
                  ? "bg-gradient-to-tr from-zinc-800 via-zinc-900 to-rose-950/60 shadow-rose-950/30"
                  : "bg-gradient-to-tr from-emerald-700 via-emerald-500 to-teal-300 shadow-emerald-600/40"
              }`}
            >
              {/* Orb Inner Liquid Pattern & Core */}
              <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-zinc-950/40 backdrop-blur-md flex items-center justify-center border border-white/20 relative">
                {voiceState === "speaking" && (
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5, 6].map((bar) => (
                      <div
                        key={bar}
                        className="w-1.5 bg-emerald-300 rounded-full animate-bounce"
                        style={{
                          height: `${Math.sin(bar * 1.2) * 20 + 28}px`,
                          animationDelay: `${bar * 0.12}s`,
                        }}
                      />
                    ))}
                  </div>
                )}

                {voiceState === "thinking" && (
                  <div className="flex items-center gap-2 text-indigo-200 animate-spin">
                    <Sparkles className="w-8 h-8" />
                  </div>
                )}

                {voiceState === "listening" && (
                  <div className="w-16 h-16 rounded-full bg-emerald-400/20 flex items-center justify-center border border-emerald-400/40 animate-pulse">
                    <Mic className="w-8 h-8 text-emerald-300" />
                  </div>
                )}

                {voiceState === "muted" && (
                  <div className="w-16 h-16 rounded-full bg-rose-500/20 flex items-center justify-center border border-rose-500/40">
                    <MicOff className="w-8 h-8 text-rose-400" />
                  </div>
                )}
              </div>
            </div>
          </button>

          {/* Voice State Status Indicator Pill */}
          <div className="mt-6 flex flex-col items-center gap-1.5">
            <div
              className={`px-4 py-1.5 rounded-full text-xs font-semibold flex items-center gap-2 border shadow-lg transition-all ${
                voiceState === "speaking"
                  ? "bg-emerald-950 border-emerald-500/60 text-emerald-300"
                  : voiceState === "thinking"
                  ? "bg-indigo-950 border-indigo-500/60 text-indigo-300"
                  : voiceState === "muted"
                  ? "bg-rose-950 border-rose-500/60 text-rose-300"
                  : "bg-zinc-900 border-zinc-700 text-zinc-200"
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  voiceState === "speaking"
                    ? "bg-emerald-400 animate-ping"
                    : voiceState === "thinking"
                    ? "bg-indigo-400 animate-pulse"
                    : voiceState === "muted"
                    ? "bg-rose-500"
                    : "bg-emerald-400"
                }`}
              />
              <span>
                {voiceState === "speaking" && "AI is Speaking..."}
                {voiceState === "thinking" && "AI Thinking & Resolving..."}
                {voiceState === "listening" && "Listening... Speak now"}
                {voiceState === "muted" && "Microphone Muted"}
              </span>
            </div>
            <span className="text-[11px] text-zinc-500">
              Tap orb to cycle demo states
            </span>
          </div>
        </div>

        {/* 3. Live Speech Transcript Preview */}
        {showTranscript && (
          <div className="w-full max-w-xl mx-auto mb-4 bg-zinc-900/90 border border-zinc-800 rounded-xl p-4 text-xs shadow-2xl backdrop-blur transition-all">
            <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-2 font-medium">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Live Subtitles & Captions
              </span>
              <button
                onClick={() => setShowTranscript(false)}
                className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                Hide
              </button>
            </div>
            <div className="space-y-2">
              <p className="text-zinc-400">
                <strong className="text-zinc-200">You:</strong> "How do I setup Expo Router tab screens with custom tab icons in React Native?"
              </p>
              <p className="text-emerald-300 leading-relaxed">
                <strong className="text-emerald-400">Chai AI ({selectedVoice}):</strong> "In Expo Router, wrap your tab screens in a Tabs layout file (`app/(tabs)/_layout.tsx`) and specify `screenOptions` with Lucide icons..."
              </p>
            </div>
          </div>
        )}
      </main>

      {/* 4. Bottom ChatGPT Voice Control Dock */}
      <footer className="h-20 px-6 border-t border-zinc-800/80 bg-zinc-950/90 backdrop-blur flex items-center justify-center z-20 shrink-0">
        <div className="flex items-center gap-4 sm:gap-6">
          {/* Mute Microphone Button */}
          <button
            onClick={handleMuteToggle}
            className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-200 shadow-md cursor-pointer ${
              isMuted
                ? "bg-rose-950 border-rose-600/80 text-rose-300 shadow-rose-950/50"
                : "bg-zinc-900 border-zinc-700/80 text-zinc-200 hover:bg-zinc-800 hover:text-white"
            }`}
            title={isMuted ? "Unmute Microphone" : "Mute Microphone"}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* Speaker Mute / Sound Toggle */}
          <button
            onClick={() => setIsSpeakerMuted(!isSpeakerMuted)}
            className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-200 shadow-md cursor-pointer ${
              isSpeakerMuted
                ? "bg-zinc-800 border-zinc-700 text-amber-400"
                : "bg-zinc-900 border-zinc-700/80 text-zinc-200 hover:bg-zinc-800"
            }`}
            title={isSpeakerMuted ? "Unmute Audio Output" : "Mute Audio Output"}
          >
            {isSpeakerMuted ? (
              <VolumeX className="w-5 h-5" />
            ) : (
              <Volume2 className="w-5 h-5" />
            )}
          </button>

          {/* Red Exit / End Call Button (Returns to Text Chat) */}
          <button
            onClick={toggleVoiceMode}
            className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 transition-all hover:scale-105 active:scale-95 border border-rose-400/40 cursor-pointer"
            title="End Voice Session & Back to Chat"
          >
            <PhoneOff className="w-6 h-6" />
          </button>

          {/* Toggle Transcript Subtitles */}
          <button
            onClick={() => setShowTranscript(!showTranscript)}
            className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-200 shadow-md cursor-pointer ${
              showTranscript
                ? "bg-emerald-950 border-emerald-600/80 text-emerald-300"
                : "bg-zinc-900 border-zinc-700/80 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
            }`}
            title="Toggle Live Subtitles"
          >
            <Sliders className="w-5 h-5" />
          </button>
        </div>
      </footer>
    </div>
  );
}


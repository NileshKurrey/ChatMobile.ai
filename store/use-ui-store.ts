import { create } from "zustand";

interface UIState {
  isVoiceMode: boolean;
  isMobileSidebarOpen: boolean;
  setIsVoiceMode: (val: boolean) => void;
  toggleVoiceMode: () => void;
  setIsMobileSidebarOpen: (val: boolean) => void;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isVoiceMode: false,
  isMobileSidebarOpen: false,
  setIsVoiceMode: (val) => set({ isVoiceMode: val }),
  toggleVoiceMode: () => set((state) => ({ isVoiceMode: !state.isVoiceMode })),
  setIsMobileSidebarOpen: (val) => set({ isMobileSidebarOpen: val }),
  openMobileSidebar: () => set({ isMobileSidebarOpen: true }),
  closeMobileSidebar: () => set({ isMobileSidebarOpen: false }),
}));

// Alias for convenience
export const useUI = useUIStore;

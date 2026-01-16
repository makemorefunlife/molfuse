"use client";

import { useEffect, useState } from "react";
import { DOCK_DEFAULTS, STORAGE_KEYS } from "@/lib/constants";

/**
 * Dock settings type
 */
export interface DockSettings {
  panelHeight: number;
  baseItemSize: number;
  magnification: number;
  backgroundColor: string;
  backgroundOpacity: number;
}

/**
 * Default dock settings
 */
const DEFAULT_SETTINGS: DockSettings = {
  panelHeight: DOCK_DEFAULTS.PANEL_HEIGHT,
  baseItemSize: DOCK_DEFAULTS.BASE_ITEM_SIZE,
  magnification: DOCK_DEFAULTS.MAGNIFICATION,
  backgroundColor: DOCK_DEFAULTS.BACKGROUND_COLOR,
  backgroundOpacity: DOCK_DEFAULTS.BACKGROUND_OPACITY,
};

/**
 * Custom hook for managing dock settings with localStorage sync
 * @returns Dock settings state and setter
 */
export function useDockSettings() {
  const [settings, setSettings] = useState<DockSettings>(DEFAULT_SETTINGS);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedPanelHeight = localStorage.getItem(STORAGE_KEYS.DOCK_PANEL_HEIGHT);
    const savedBaseItemSize = localStorage.getItem(STORAGE_KEYS.DOCK_BASE_ITEM_SIZE);
    const savedMagnification = localStorage.getItem(STORAGE_KEYS.DOCK_MAGNIFICATION);
    const savedBackgroundColor = localStorage.getItem(STORAGE_KEYS.DOCK_BACKGROUND_COLOR);
    const savedBackgroundOpacity = localStorage.getItem(STORAGE_KEYS.DOCK_BACKGROUND_OPACITY);

    setSettings({
      panelHeight: savedPanelHeight ? Number(savedPanelHeight) : DEFAULT_SETTINGS.panelHeight,
      baseItemSize: savedBaseItemSize ? Number(savedBaseItemSize) : DEFAULT_SETTINGS.baseItemSize,
      magnification: savedMagnification ? Number(savedMagnification) : DEFAULT_SETTINGS.magnification,
      backgroundColor: savedBackgroundColor || DEFAULT_SETTINGS.backgroundColor,
      backgroundOpacity: savedBackgroundOpacity ? Number(savedBackgroundOpacity) : DEFAULT_SETTINGS.backgroundOpacity,
    });
  }, []);

  // Listen to custom "dockSettingsChange" event for cross-component sync
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleDockSettingsChange = (event: Event) => {
      const customEvent = event as CustomEvent<Partial<DockSettings>>;
      if (customEvent.detail) {
        setSettings((prev) => ({
          ...prev,
          ...customEvent.detail,
        }));
      }
    };

    window.addEventListener("dockSettingsChange", handleDockSettingsChange);

    return () => {
      window.removeEventListener("dockSettingsChange", handleDockSettingsChange);
    };
  }, []);

  // Listen to storage event for cross-tab synchronization
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorageChange = (event: StorageEvent) => {
      // Only handle dock-related storage changes
      if (!event.key || !event.key.startsWith("dock_")) return;

      // Reload all settings from localStorage when any dock setting changes
      const savedPanelHeight = localStorage.getItem(STORAGE_KEYS.DOCK_PANEL_HEIGHT);
      const savedBaseItemSize = localStorage.getItem(STORAGE_KEYS.DOCK_BASE_ITEM_SIZE);
      const savedMagnification = localStorage.getItem(STORAGE_KEYS.DOCK_MAGNIFICATION);
      const savedBackgroundColor = localStorage.getItem(STORAGE_KEYS.DOCK_BACKGROUND_COLOR);
      const savedBackgroundOpacity = localStorage.getItem(STORAGE_KEYS.DOCK_BACKGROUND_OPACITY);

      setSettings({
        panelHeight: savedPanelHeight ? Number(savedPanelHeight) : DEFAULT_SETTINGS.panelHeight,
        baseItemSize: savedBaseItemSize ? Number(savedBaseItemSize) : DEFAULT_SETTINGS.baseItemSize,
        magnification: savedMagnification ? Number(savedMagnification) : DEFAULT_SETTINGS.magnification,
        backgroundColor: savedBackgroundColor || DEFAULT_SETTINGS.backgroundColor,
        backgroundOpacity: savedBackgroundOpacity ? Number(savedBackgroundOpacity) : DEFAULT_SETTINGS.backgroundOpacity,
      });
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Save to localStorage when settings change
  useEffect(() => {
    if (typeof window === "undefined") return;

    localStorage.setItem(STORAGE_KEYS.DOCK_PANEL_HEIGHT, settings.panelHeight.toString());
    localStorage.setItem(STORAGE_KEYS.DOCK_BASE_ITEM_SIZE, settings.baseItemSize.toString());
    localStorage.setItem(STORAGE_KEYS.DOCK_MAGNIFICATION, settings.magnification.toString());
    localStorage.setItem(STORAGE_KEYS.DOCK_BACKGROUND_COLOR, settings.backgroundColor);
    localStorage.setItem(STORAGE_KEYS.DOCK_BACKGROUND_OPACITY, settings.backgroundOpacity.toString());
  }, [settings]);

  return { settings, setSettings };
}

/**
 * Dispatch a custom event to notify all dock instances of settings change
 * @param settings - New dock settings
 */
export function dispatchDockSettingsChange(settings: Partial<DockSettings>) {
  if (typeof window === "undefined") return;

  const event = new CustomEvent("dockSettingsChange", {
    detail: settings,
  });
  window.dispatchEvent(event);
}

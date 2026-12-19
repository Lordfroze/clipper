// ==========================================
// UI STORE - Svelte 5 Runes
// ==========================================

import type { UIState, Notification, NotificationType } from '../types';
import { DEFAULT_UI_STATE } from '../types';

let notifications = $state<Notification[]>([]);
let notifTimeouts = new Map<string, ReturnType<typeof setTimeout>>();

function createUIStore(): UIState & {
  setActiveTab: (tab: UIState['activeTab']) => void;
  toggleSafeZone: () => void;
  setPreviewingClip: (value: boolean) => void;
  setExporting: (value: boolean) => void;
  openExportModal: () => void;
  closeExportModal: () => void;
  showNotification: (title: string, message: string, type: NotificationType, duration?: number) => void;
  hideNotification: (id: string) => void;
  clearNotifications: () => void;
} {
  let activeTab = $state<UIState['activeTab']>('video');
  let showSafeZone = $state(true);
  let isPreviewingClip = $state(false);
  let isExporting = $state(false);
  let exportModalOpen = $state(false);

  const setActiveTab = (tab: UIState['activeTab']) => {
    activeTab = tab;
  };

  const toggleSafeZone = () => {
    showSafeZone = !showSafeZone;
  };

  const setPreviewingClip = (value: boolean) => {
    isPreviewingClip = value;
  };

  const setExporting = (value: boolean) => {
    isExporting = value;
  };

  const openExportModal = () => {
    exportModalOpen = true;
  };

  const closeExportModal = () => {
    exportModalOpen = false;
  };

  const showNotification = (title: string, message: string, type: NotificationType, duration = 5500) => {
    const id = crypto.randomUUID();
    const notification: Notification = { id, title, message, type };
    notifications = [...notifications, notification];

    const timeout = setTimeout(() => {
      hideNotification(id);
    }, duration);

    notifTimeouts.set(id, timeout);
  };

  const hideNotification = (id: string) => {
    const timeout = notifTimeouts.get(id);
    if (timeout) {
      clearTimeout(timeout);
      notifTimeouts.delete(id);
    }
    notifications = notifications.filter((n) => n.id !== id);
  };

  const clearNotifications = () => {
    notifTimeouts.forEach((timeout) => clearTimeout(timeout));
    notifTimeouts.clear();
    notifications = [];
  };

  return {
    get activeTab() { return activeTab; },
    get showSafeZone() { return showSafeZone; },
    get isPreviewingClip() { return isPreviewingClip; },
    get isExporting() { return isExporting; },
    get exportModalOpen() { return exportModalOpen; },
    get notifications() { return notifications; },
    setActiveTab,
    toggleSafeZone,
    setPreviewingClip,
    setExporting,
    openExportModal,
    closeExportModal,
    showNotification,
    hideNotification,
    clearNotifications,
  };
}

export const uiStore = createUIStore();
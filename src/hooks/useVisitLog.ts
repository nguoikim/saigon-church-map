import { useState, useEffect } from 'react';
import type { UserState, Church } from '../types';

const STORAGE_KEY = 'saigon_grace_user_state';

export function useVisitLog() {
  const [userState, setUserState] = useState<UserState>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Error reading from localStorage', e);
    }
    return { visitedChurches: {}, customChurches: {}, lastSyncedAt: new Date().toISOString() };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userState));
    } catch (e) {
      console.error('Error saving to localStorage', e);
    }
  }, [userState]);

  const markAsVisited = (churchId: string, visitedAt: string, notes: string, rating?: number) => {
    setUserState((prev) => ({
      ...prev,
      visitedChurches: {
        ...prev.visitedChurches,
        [churchId]: {
          churchId,
          visitedAt,
          notes,
          rating,
        },
      },
    }));
  };

  const unmarkAsVisited = (churchId: string) => {
    setUserState((prev) => {
      const updated = { ...prev.visitedChurches };
      delete updated[churchId];
      return { ...prev, visitedChurches: updated };
    });
  };

  const addCustomChurch = (church: Church) => {
    setUserState((prev) => ({
      ...prev,
      customChurches: {
        ...(prev.customChurches || {}),
        [church.id]: church,
      },
    }));
  };

  const updateLastSyncedAt = (timeStr: string) => {
    setUserState((prev) => ({
      ...prev,
      lastSyncedAt: timeStr,
    }));
  };

  const exportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(userState, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `saigon_grace_log_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importData = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        if (parsed && typeof parsed === 'object' && 'visitedChurches' in parsed) {
          setUserState(parsed);
          alert('Nhập dữ liệu thành công!');
        } else {
          alert('File không đúng định dạng dữ liệu Saigon Grace Map.');
        }
      } catch (err) {
        console.error(err);
        alert('Lỗi khi đọc file JSON.');
      }
    };
    reader.readAsText(file);
  };

  return {
    visitedChurches: userState.visitedChurches,
    customChurches: userState.customChurches || {},
    lastSyncedAt: userState.lastSyncedAt || new Date().toISOString(),
    markAsVisited,
    unmarkAsVisited,
    addCustomChurch,
    updateLastSyncedAt,
    exportData,
    importData,
  };
}

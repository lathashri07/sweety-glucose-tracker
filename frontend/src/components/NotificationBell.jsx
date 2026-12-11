import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Bot, CheckCheck, RefreshCw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  fetchNotificationsRequest,
  markAllNotificationsReadRequest,
  markNotificationReadRequest,
  triggerDailyReminderJobRequest,
} from '../api/notifications.api';
import { formatDisplayDate } from '../utils/date';

export default function NotificationBell() {
  const navigate = useNavigate();
  const containerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [checkingNow, setCheckingNow] = useState(false);
  const [statusNote, setStatusNote] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchNotificationsRequest();
      setItems(res.data || []);
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // Fail silently in navbar polling
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);
    return () => clearInterval(interval);
  }, [loadNotifications]);

  // Close popover on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleToggle = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    setStatusNote('');
    if (nextOpen) {
      loadNotifications();
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markNotificationReadRequest(id);
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch {
      // Ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsReadRequest();
      setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
      setUnreadCount(0);
    } catch {
      // Ignore
    }
  };

  const handleCheckNow = async () => {
    setCheckingNow(true);
    setStatusNote('');
    try {
      await triggerDailyReminderJobRequest();
      setStatusNote('Reminder check queued...');
      // Give the BullMQ worker a moment to process & save to PostgreSQL
      setTimeout(async () => {
        await loadNotifications();
        setStatusNote('');
        setCheckingNow(false);
      }, 800);
    } catch {
      setStatusNote('Background worker/Redis is offline.');
      setCheckingNow(false);
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        aria-label="Open reminder notifications"
        className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute -right-11 sm:right-0 mt-2 w-[min(22rem,calc(100vw-2rem))] sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
          {/* Chat Header */}
          <div className="bg-tulasi-600 tulasi-shine-surface text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-full bg-white/15 flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight">Sweety Assistant</p>
                <p className="text-[11px] text-tulasi-100">Daily Glucose Reminders</p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleCheckNow}
                disabled={checkingNow}
                title="Run BullMQ reminder check now"
                className="inline-flex items-center gap-1 rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`h-3 w-3 ${checkingNow ? 'animate-spin' : ''}`} />
                <span>Check</span>
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  title="Mark all as read"
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {statusNote && (
            <div className="bg-tulasi-50 border-b border-tulasi-100 px-4 py-1.5 text-[11px] font-medium text-tulasi-700">
              {statusNote}
            </div>
          )}

          {/* Chat Message Feed */}
          <div className="max-h-80 overflow-y-auto bg-slate-50 p-3.5 space-y-3">
            {loading && items.length === 0 ? (
              <div className="space-y-2.5">
                <div className="h-16 rounded-2xl bg-white animate-pulse" />
                <div className="h-16 rounded-2xl bg-white animate-pulse" />
              </div>
            ) : items.length === 0 ? (
              <div className="py-8 px-4 text-center">
                <Sparkles className="h-6 w-6 text-tulasi-600 mx-auto mb-2" />
                <p className="text-sm font-semibold text-slate-800">All caught up!</p>
                <p className="text-xs text-slate-500 mt-1">
                  No pending reminders yet. Click <strong>Check</strong> above to run a
                  reminder check now.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.id} className="flex items-start gap-2.5">
                  <div className="h-7 w-7 rounded-full bg-tulasi-100 text-tulasi-700 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="h-3.5 w-3.5" />
                  </div>

                  <div
                    onClick={() => {
                      if (!item.isRead) handleMarkRead(item.id);
                    }}
                    className={`flex-1 rounded-2xl rounded-tl-xs px-3.5 py-2.5 border text-xs transition-colors ${
                      item.isRead
                        ? 'bg-white border-slate-200 text-slate-700'
                        : 'bg-tulasi-50/70 border-tulasi-200 text-slate-900 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-semibold text-slate-900">{item.title}</span>
                      {!item.isRead && (
                        <span className="h-2 w-2 rounded-full bg-tulasi-500 shadow-[0_0_6px_rgba(40,184,8,0.65)] shrink-0" />
                      )}
                    </div>

                    <p className="leading-relaxed text-slate-700">{item.message}</p>

                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
                      <span>{formatDisplayDate(item.reminderDate)}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!item.isRead) handleMarkRead(item.id);
                          setOpen(false);
                          navigate('/dashboard');
                        }}
                        className="font-semibold text-tulasi-700 hover:text-tulasi-800 cursor-pointer"
                      >
                        Log reading →
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
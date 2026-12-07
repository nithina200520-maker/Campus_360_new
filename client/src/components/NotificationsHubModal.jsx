import React from 'react';
import {
  Bell,
  X,
  ArrowLeft,
  ArrowRight,
  Download,
  ExternalLink,
} from 'lucide-react';
import { formatSystemDateTime } from '../utils/dateTime';
import { parseNotificationPayload } from '../utils/notifications';

export default function NotificationsHubModal({
  showListModal,
  onCloseListModal,
  notificationCards,
  totalUnreadNotifications,
  notifLoading = false,
  selectedModule,
  onSelectModule,
  onCloseDetails,
  onViewAllNotifications,
  selectedNotifIndex = 0,
  onChangeNotifIndex,
  onMarkSingleRead,
  onMarkModuleRead,
  onMarkAllRead,
  onOpenRelatedModule,
  accentColor = 'cyan',
}) {
  const isAmber = accentColor === 'amber';
  const badgeBg = isAmber ? 'bg-amber-500 text-black' : 'bg-cyan-500 text-black';
  const accentText = isAmber ? 'text-amber-300' : 'text-cyan-300';
  const accentBorder = isAmber ? 'border-amber-400/50' : 'border-cyan-400/50';

  if (selectedModule) {
    const ActiveIcon = selectedModule.icon || Bell;
    const items = Array.isArray(selectedModule.items) ? selectedModule.items : [];
    const totalItems = items.length;
    const safeIndex = totalItems > 0 ? Math.min(Math.max(0, selectedNotifIndex), totalItems - 1) : 0;
    const activeItem = totalItems > 0 ? items[safeIndex] : null;

    const displayTitle = activeItem ? activeItem.title : selectedModule.latestTitle;
    const displayRawMsg = activeItem ? activeItem.message : (selectedModule.containedMessage || selectedModule.latestMessage);
    const parsed = parseNotificationPayload(displayRawMsg);
    const displayTime = activeItem
      ? (activeItem.createdAt ? formatSystemDateTime(activeItem.createdAt) : (activeItem.time || 'Recently'))
      : selectedModule.latestTime;
    const displaySender = activeItem ? (activeItem.sender || selectedModule.sender || 'Admin') : (selectedModule.sender || 'Admin');
    const displayCategory = activeItem ? (activeItem.category || selectedModule.category || 'System Update') : (selectedModule.category || 'System Update');
    const displayReadStatus = activeItem ? (activeItem.isRead ? 'Read' : 'Unread') : (selectedModule.readStatus || (selectedModule.unread > 0 ? 'Unread' : 'Read'));

    const hasPrev = safeIndex > 0;
    const hasNext = safeIndex < totalItems - 1;

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
        onClick={onCloseDetails}
      >
        <div
          className={`relative w-full max-w-lg rounded-3xl border ${accentBorder} bg-[#09152b] p-6 text-left shadow-[0_0_40px_rgba(0,242,254,0.35)] max-h-[92vh] overflow-y-auto`}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            aria-label="Close notification details"
            onClick={onCloseDetails}
            className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="mb-4 flex items-center justify-between gap-3 pr-8">
            <div className="flex items-center gap-3">
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${accentBorder} bg-cyan-500/15 ${accentText}`}>
                <ActiveIcon className="h-5 w-5" />
              </div>
              <div>
                <div className={`text-[10px] font-bold uppercase tracking-[0.16em] ${accentText}`}>Notification Details</div>
                <h3 className="text-xl font-bold text-white">{selectedModule.name}</h3>
              </div>
            </div>
          </div>

          {/* Stepper Bar: Prev / Next across multiple notifications for this module */}
          {totalItems > 0 && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-2xl border border-cyan-500/20 bg-[#060e20] px-3 py-2">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={() => onChangeNotifIndex(safeIndex - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/25 bg-[#09162e] px-3 py-1.5 text-[11px] font-bold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
              </button>

              <div className="text-center">
                <span className="text-[11px] font-bold text-white">
                  Notification {safeIndex + 1} of {totalItems}
                </span>
                {selectedModule.unread > 0 && (
                  <span className="ml-2 rounded-full bg-cyan-500/20 border border-cyan-400/40 px-2 py-0.5 text-[10px] font-bold text-cyan-300">
                    {selectedModule.unread} unread
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!hasNext}
                onClick={() => onChangeNotifIndex(safeIndex + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/25 bg-[#09162e] px-3 py-1.5 text-[11px] font-bold text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-500/15 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Title</div>
              <div className={`rounded-xl border border-cyan-500/20 bg-[#060e20] px-3 py-2 text-sm font-semibold ${accentText}`}>
                {displayTitle}
              </div>
            </div>

            <div>
              <div className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Message</div>
              <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] px-3 py-3 text-sm leading-relaxed text-slate-200 whitespace-pre-line break-words max-h-40 overflow-y-auto">
                {parsed.bodyText}
              </div>

              {parsed.fileUrl && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-cyan-500/25 bg-[#061229] px-3 py-2 text-xs">
                  <span className="truncate font-mono text-[11px] text-slate-300 max-w-[230px]" title={parsed.attachmentName}>
                    {parsed.attachmentName || 'Official Attachment'}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={parsed.viewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-[11px] font-bold text-slate-200"
                    >
                      <ExternalLink className="h-3 w-3 text-cyan-400" />
                      <span>Open</span>
                    </a>
                    <a
                      href={parsed.downloadUrl}
                      download={parsed.attachmentName || 'attachment.pdf'}
                      className={`inline-flex items-center gap-1 rounded-lg ${badgeBg} px-2.5 py-1 text-[11px] font-bold`}
                    >
                      <Download className="h-3 w-3" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
              <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Date &amp; Time</div>
                <div className="mt-1 font-medium text-white">{displayTime}</div>
              </div>
              <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Sender</div>
                <div className="mt-1 font-medium text-white">{displaySender}</div>
              </div>
              <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Category</div>
                <div className="mt-1 font-medium text-white">{displayCategory}</div>
              </div>
              <div className="rounded-xl border border-cyan-500/20 bg-[#060e20] p-3">
                <div className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">Status</div>
                <div className={`mt-1 font-bold ${displayReadStatus === 'Unread' ? 'text-cyan-300' : 'text-emerald-300'}`}>
                  {displayReadStatus}
                </div>
              </div>
            </div>

            {totalItems > 1 && (
              <div>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                  All {selectedModule.name} Alerts ({totalItems}) — Click any to inspect
                </div>
                <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                  {items.map((item, idx) => {
                    const isSelected = idx === safeIndex;
                    const itemBody = parseNotificationPayload(item.message).bodyText;
                    return (
                      <button
                        key={item.id || idx}
                        type="button"
                        onClick={() => onChangeNotifIndex(idx)}
                        className={`w-full text-left rounded-xl border p-2.5 text-xs transition cursor-pointer ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_12px_rgba(0,242,254,0.2)]'
                            : item.isRead
                              ? 'border-cyan-500/15 bg-[#060e20]/70 text-slate-300 hover:border-cyan-500/35'
                              : 'border-cyan-400/40 bg-[#0a1c3b] text-white hover:border-cyan-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span className="truncate text-cyan-300">
                            {idx + 1}. {item.title}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {!item.isRead && (
                              <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
                            )}
                            <span className="text-[10px] font-normal text-slate-400">
                              {item.createdAt ? formatSystemDateTime(item.createdAt) : item.time}
                            </span>
                          </div>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-300 line-clamp-2 whitespace-pre-line">{itemBody}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={displayReadStatus === 'Read'}
              onClick={() => {
                if (activeItem && onMarkSingleRead) {
                  onMarkSingleRead(selectedModule.id, activeItem.id);
                } else {
                  onMarkModuleRead(selectedModule.id);
                }
              }}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                displayReadStatus === 'Read'
                  ? 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 cursor-default'
                  : `${badgeBg} hover:opacity-90 cursor-pointer`
              }`}
            >
              {displayReadStatus === 'Read' ? 'Marked as Read ✓' : 'Mark as Read'}
            </button>
            {selectedModule.unread > 1 && (
              <button
                type="button"
                onClick={() => onMarkModuleRead(selectedModule.id)}
                className="rounded-xl border border-cyan-400/40 bg-[#0d1e33] px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#112844] cursor-pointer"
              >
                Mark {selectedModule.name.split(' ')[0]} Read
              </button>
            )}
            <button
              type="button"
              disabled={totalUnreadNotifications === 0}
              onClick={onMarkAllRead}
              className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                totalUnreadNotifications === 0
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 cursor-default'
                  : 'border-cyan-400/40 bg-[#0d1e33] text-cyan-200 hover:bg-[#112844] cursor-pointer'
              }`}
            >
              {totalUnreadNotifications === 0 ? 'All Read ✓' : 'Mark All as Read'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (onViewAllNotifications) {
                  onViewAllNotifications();
                } else {
                  onCloseDetails();
                }
              }}
              className="rounded-xl border border-cyan-400/40 bg-[#0d1e33] px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#112844] cursor-pointer"
            >
              View All Notifications
            </button>
            <button
              type="button"
              onClick={() => {
                const modId = selectedModule.id;
                onCloseDetails();
                onOpenRelatedModule(modId);
              }}
              className="rounded-xl border border-cyan-400/40 bg-[#0d1e33] px-4 py-2 text-xs font-bold text-cyan-200 transition hover:bg-[#112844] cursor-pointer"
            >
              Open Related Module
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!showListModal) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onCloseListModal}
    >
      <div
        className={`relative w-full max-w-3xl p-5 sm:p-6 rounded-3xl bg-[#09152b] border ${accentBorder} shadow-[0_0_40px_rgba(0,242,254,0.4)] text-left max-h-[90vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-cyan-500/20">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-cyan-500/20 border ${accentBorder} flex items-center justify-center ${accentText}`}>
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Notifications</h2>
              <p className="text-[11px] text-slate-400">Module alerts and live campus updates</p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className={`rounded-full border border-cyan-400/30 bg-cyan-950/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${accentText}`}>
              {notifLoading ? 'Syncing...' : `${totalUnreadNotifications} unread`}
            </div>
            <button
              type="button"
              aria-label="Close notifications"
              onClick={onCloseListModal}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {notificationCards.map((card) => {
            const Icon = card.icon;
            const isNew = card.status === 'new' && card.unread > 0;
            const previewMsg = parseNotificationPayload(card.latestMessage).bodyText;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectModule(card)}
                className="group rounded-2xl border border-cyan-500/20 bg-[#060e20] p-4 text-left shadow-[0_0_15px_rgba(6,182,212,0.12)] transition-all hover:border-cyan-400 hover:shadow-[0_0_25px_rgba(0,242,254,0.3)] cursor-pointer"
              >
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-950/60 ${accentText}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">Module</div>
                      <div className="text-sm font-bold text-white">{card.name}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex h-2.5 w-2.5 rounded-full ${isNew ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.9)]' : 'bg-slate-600'}`}
                    ></span>
                    {card.unread > 0 && (
                      <span className={`rounded-full ${badgeBg} px-1.5 py-0.5 text-[10px] font-bold`}>
                        {card.unread}
                      </span>
                    )}
                    {card.totalCount > 1 && (
                      <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] font-semibold text-slate-300">
                        {card.totalCount} total
                      </span>
                    )}
                  </div>
                </div>

                <div className={`mb-2 text-[11px] font-semibold ${accentText}`}>{card.latestTitle}</div>
                <div className="line-clamp-2 text-[11px] leading-relaxed text-slate-300">{previewMsg}</div>

                <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400">
                  <span>{card.sender}</span>
                  <span>{card.latestTime}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-5 pt-3 border-t border-cyan-500/20 flex justify-between items-center text-xs">
          <button
            type="button"
            onClick={onMarkAllRead}
            className={`${accentText} hover:underline font-semibold cursor-pointer`}
          >
            Mark all as read
          </button>
          <button
            type="button"
            onClick={onCloseListModal}
            className={`px-4 py-1.5 rounded-xl ${badgeBg} font-bold hover:opacity-90 cursor-pointer`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

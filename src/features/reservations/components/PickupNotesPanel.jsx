'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquare, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatRelativeTime } from '@/lib/utils/dateUtils';
import {
  PICKUP_NOTE_PRESETS,
  sendPickupNote,
  subscribePickupNotes,
} from '../services/pickupNotesService';

export function PickupNotesPanel({
  reservation,
  currentUser,
  role = 'claimant',
}) {
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [rulesUnavailable, setRulesUnavailable] = useState(false);

  const reservationId = reservation?.id || null;
  const userId = currentUser?.uid || null;

  useEffect(() => {
    if (!expanded || !reservationId || !userId) return undefined;

    setRulesUnavailable(false);
    const unsub = subscribePickupNotes(
      reservationId,
      userId,
      (items) => {
        setNotes(items);
        setRulesUnavailable(false);
      },
      (err) => {
        if (err?.code === 'permission-denied') {
          setRulesUnavailable(true);
        }
      }
    );

    return () => unsub();
  }, [expanded, reservationId, userId]);

  if (!reservationId || !userId) return null;

  const presets = PICKUP_NOTE_PRESETS[role] || PICKUP_NOTE_PRESETS.claimant;

  const handleSend = async (textToSend) => {
    const clean = String(textToSend || '').trim();
    if (!clean || sending) return;

    setSending(true);
    try {
      await sendPickupNote({
        reservation,
        senderUser: currentUser,
        senderRole: role,
        text: clean,
      });
      setDraft('');
      setRulesUnavailable(false);
      toast.success('Quick note sent.');
    } catch (err) {
      toast.error(err?.message || 'Unable to send note right now.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border/80 bg-secondary/35 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left hover:bg-secondary/60 transition-colors cursor-pointer"
        aria-expanded={expanded}
      >
        <span className="inline-flex items-center gap-2 text-xs font-medium text-foreground">
          <MessageSquare className="w-3.5 h-3.5 text-[#8B5CF6] shrink-0" />
          <span>Quick pickup notes</span>
          {expanded && notes.length > 0 && (
            <span className="text-[11px] text-muted-foreground tabular-nums">
              ({notes.length})
            </span>
          )}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
          <span>{expanded ? 'Hide' : 'Coordinate time'}</span>
          {expanded ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </span>
      </button>

      {expanded && (
        <div className="px-4 pb-4 pt-2 border-t border-border/70 space-y-3 bg-card/60">
          {rulesUnavailable ? (
            <p className="text-xs text-muted-foreground py-1">
              Quick notes are waiting on the updated <span className="font-mono">pickup_notes</span> Firestore security rule to be deployed.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-1.5">
                {presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={sending}
                    onClick={() => handleSend(preset)}
                    className="px-3 py-1 rounded-full text-[11px] font-medium border border-border bg-card text-foreground/85 hover:border-foreground/30 hover:bg-secondary transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              {notes.length > 0 ? (
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {notes.map((note) => {
                    const isMine = note.senderId === userId;
                    return (
                      <div
                        key={note.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                            isMine
                              ? 'bg-foreground text-background'
                              : 'bg-secondary border border-border/80 text-foreground'
                          }`}
                        >
                          {!isMine && (
                            <p className="text-[10px] font-semibold opacity-70 mb-0.5">
                              {note.senderName}
                            </p>
                          )}
                          <p className="break-words">{note.text}</p>
                        </div>
                        <span className="text-[10px] text-muted-foreground mt-0.5 px-1 tabular-nums">
                          {formatRelativeTime(note.createdAt)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No notes yet. Send a quick update about arrival or pickup timing.
                </p>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend(draft);
                }}
                className="flex items-center gap-2 pt-1"
              >
                <Input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  maxLength={240}
                  placeholder="Write a short pickup update..."
                  className="h-9 text-xs bg-card flex-1"
                  aria-label="Short pickup note"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={sending || !draft.trim()}
                  className="h-9 px-3 shrink-0"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="sr-only">Send note</span>
                </Button>
              </form>
            </>
          )}
        </div>
      )}
    </div>
  );
}

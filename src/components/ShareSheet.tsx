'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, Check, Copy, Download, Link2, Share2, X } from '@keyline-icons/react';
import type { WrappedData } from '@/lib/types';

export function ShareSheet({ data, open, onClose }: { data: WrappedData; open: boolean; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState<'link' | 'caption' | null>(null);
  const [cardFile, setCardFile] = useState<File | null>(null);

  const origin = typeof window === 'undefined' ? '' : window.location.origin;
  const shareUrl = `${origin}/w/${data.username}`;
  const imageUrl = `/w/${data.username}/image`;
  const fileName = `watchify-${data.username}.png`;
  const caption = `${data.verifiedCount} verified films. ${data.hours} hours. Top genre: ${data.topGenre}.\n\nSeen it? Prove it. → ${shareUrl}\n\n#watchify #movies #filmtok`;

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    fetch(imageUrl)
      .then((response) => response.blob())
      .then((blob) => { if (!cancelled) setCardFile(new File([blob], fileName, { type: 'image/png' })); })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, [open, imageUrl, fileName]);

  const download = async () => {
    const response = await fetch(imageUrl);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    return blob;
  };

  const copy = async (value: string, kind: 'link' | 'caption') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setStatus('Copy did not work here. Select the text instead.');
    }
  };

  const toInstagram = async () => {
    setBusy(true);
    setStatus('');
    try {
      const file = cardFile ?? new File([await download()], fileName, { type: 'image/png' });
      if (typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: `${data.username}'s Watchify card`, text: caption });
        setStatus('Shared. Pick Instagram in the share sheet to post it to your story.');
      } else {
        setStatus('Card saved to your downloads. Open Instagram → Stories → choose it from your camera roll. Caption is ready below.');
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') setStatus('Could not open the share sheet. The card was still downloaded.');
    } finally {
      setBusy(false);
    }
  };

  const shareLink = async () => {
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `${data.username}'s Watchify wrapped`, text: `${data.verifiedCount} verified films. Seen it? Prove it.`, url: shareUrl });
      } catch { /* cancelled */ }
    } else {
      await copy(shareUrl, 'link');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[600] flex items-end justify-center bg-black/80 p-0 backdrop-blur-md md:items-center md:p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="w-full max-w-md rounded-t-lg border border-border bg-ink p-6 md:rounded-lg md:p-8"
            initial={{ y: 40, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="label">Share card</p>
                <h2 className="mt-2 font-display text-4xl leading-none tracking-[-0.04em]">Send it.</h2>
              </div>
              <button type="button" onClick={onClose} aria-label="Close" className="icon-button h-9 w-9"><X size={17} strokeWidth={1.5} /></button>
            </div>

            <div className="mt-6 flex gap-4 rounded-md border border-border bg-surface p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={imageUrl} alt={`${data.username}'s wrapped card`} className="h-32 w-[72px] shrink-0 rounded-md object-cover" />
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] uppercase tracking-wider text-grey-500">Caption</p>
                <p className="mt-2 line-clamp-4 whitespace-pre-line text-[12px] leading-relaxed text-grey-300">{caption}</p>
                <button type="button" onClick={() => copy(caption, 'caption')} className="mt-3 flex items-center gap-2 text-[12px] text-text underline decoration-grey-500 underline-offset-4">
                  {copied === 'caption' ? <Check size={13} /> : <Copy size={13} />}
                  {copied === 'caption' ? 'Copied' : 'Copy caption'}
                </button>
              </div>
            </div>

            <p className="label mt-6">Post to Instagram</p>
            <button
              type="button"
              onClick={toInstagram}
              disabled={busy}
              className="pill pill-primary mt-3 w-full justify-center py-4 text-[15px] disabled:opacity-60"
              data-cursor="Instagram"
            >
              <Camera size={18} strokeWidth={1.5} />
              {busy ? 'Preparing card…' : 'Share to Instagram story'}
            </button>
            <p className="mt-3 text-[12px] leading-relaxed text-grey-500">
              On a phone this opens your share sheet with the 1080 × 1920 card. Pick Instagram, then add the copied caption. On a desktop it saves the image for you.
            </p>

            {status && (
              <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-md border border-border px-4 py-3 text-[12px] leading-relaxed text-grey-300">
                {status}
              </motion.p>
            )}

            <div className="mt-6 grid grid-cols-3 gap-2">
              <button type="button" onClick={shareLink} className="pill flex-col gap-2 py-4 text-[11px]" data-cursor="Share"><Share2 size={16} strokeWidth={1.5} />Share link</button>
              <button type="button" onClick={() => download()} className="pill flex-col gap-2 py-4 text-[11px]" data-cursor="Download"><Download size={16} strokeWidth={1.5} />Download</button>
              <button type="button" onClick={() => copy(shareUrl, 'link')} className="pill flex-col gap-2 py-4 text-[11px]" data-cursor="Copy">
                {copied === 'link' ? <Check size={16} /> : <Link2 size={16} strokeWidth={1.5} />}{copied === 'link' ? 'Copied' : 'Copy link'}
              </button>
            </div>

            <a
              href="instagram://story-camera"
              className="mt-5 block text-center text-[12px] text-grey-500 underline decoration-grey-500/50 underline-offset-4 hover:text-text"
            >
              Open Instagram directly
            </a>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

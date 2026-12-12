import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchPasteById } from '../redux/pasteSlice';
import {
  FiCopy,
  FiShare2,
  FiArrowLeft,
  FiEdit2,
  FiCalendar,
  FiCheck,
  FiFileText,
  FiLoader,
  FiAlertCircle
} from 'react-icons/fi';
import { toast } from 'react-hot-toast';

const ViewPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const allPastes = useSelector((state) => state.paste.pastes) || [];
  const pasteFromRedux = allPastes.find((paste) => paste._id === id);
  const [paste, setPaste] = useState(pasteFromRedux || null);
  const [loading, setLoading] = useState(!pasteFromRedux);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!pasteFromRedux) {
      setLoading(true);
      setError('');
      dispatch(fetchPasteById(id))
        .unwrap()
        .then((data) => {
          setPaste(data);
          setLoading(false);
        })
        .catch(() => {
          setError('Note not found');
          setLoading(false);
        });
    } else {
      setPaste(pasteFromRedux);
      setLoading(false);
      setError('');
    }
  }, [id, dispatch, pasteFromRedux]);

  const handleCopy = () => {
    if (!paste?.description) return;
    navigator.clipboard.writeText(paste.description);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShare = () => {
    if (!paste) return;
    const shareUrl = window.location.href;
    if (navigator.share) {
      navigator
        .share({
          title: paste.title || 'Untitled Note',
          text: paste.description,
          url: shareUrl
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success('Note link copied to clipboard!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-5rem)] w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 saas-fade-in">
        <div className="max-w-4xl mx-auto">
          <div className="saas-card rounded-2xl p-6 sm:p-8 space-y-5 animate-pulse">
            <div className="flex items-center gap-2 text-zinc-400 text-sm">
              <FiLoader className="w-4 h-4 animate-spin text-indigo-400" />
              <span>Loading note...</span>
            </div>
            <div className="h-7 w-2/3 bg-zinc-800 rounded" />
            <div className="h-4 w-40 bg-zinc-800/80 rounded" />
            <div className="h-64 w-full bg-zinc-950/80 border border-zinc-800/80 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !paste) {
    return (
      <div className="min-h-[calc(100vh-5rem)] w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 saas-fade-in">
        <div className="max-w-4xl mx-auto">
          <div className="saas-card rounded-2xl p-10 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-4">
              <FiAlertCircle className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-100">
              {error || 'Note not found'}
            </h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-sm mx-auto">
              This note may have been deleted or the link may be invalid.
            </p>
            <Link
              to="/pastes"
              className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors"
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Back to Notes</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const content = paste.description || '';
  const lineCount = content ? content.split('\n').length : 0;
  const charCount = content.length;

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 saas-fade-in">
      <div className="max-w-4xl mx-auto">
        {/* Top Back Navigation */}
        <div className="mb-6">
          <Link
            to="/pastes"
            className="group inline-flex items-center gap-2 text-sm font-medium text-zinc-400 hover:text-zinc-100 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4 text-zinc-500 group-hover:text-zinc-200 group-hover:-translate-x-0.5 transition-all" />
            <span>Back to Notes</span>
          </Link>
        </div>

        {/* Document Header + Actions */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100 break-words">
              {paste.title || 'Untitled Note'}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-zinc-500">
              {paste.createdAt && (
                <span className="inline-flex items-center gap-1.5">
                  <FiCalendar className="w-3.5 h-3.5" />
                  <time dateTime={paste.createdAt}>
                    {new Date(paste.createdAt).toLocaleDateString(undefined, {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    })}
                  </time>
                </span>
              )}
              <span className="text-zinc-700">•</span>
              <span>{lineCount} {lineCount === 1 ? 'line' : 'lines'}</span>
              <span className="text-zinc-700">•</span>
              <span>{charCount} {charCount === 1 ? 'character' : 'characters'}</span>
            </div>
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link
              to={`/?pasteId=${paste._id}`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              <FiEdit2 className="w-4 h-4 text-zinc-400" />
              <span>Edit</span>
            </Link>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <FiCheck className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-300">Copied</span>
                </>
              ) : (
                <>
                  <FiCopy className="w-4 h-4 text-zinc-400" />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] ring-1 ring-inset ring-indigo-400/30 transition-all cursor-pointer"
            >
              <FiShare2 className="w-4 h-4" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Main Content Viewport Card */}
        <div className="saas-card rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-6 py-2.5 bg-zinc-950/50 border-b border-zinc-800/80 text-xs text-zinc-500">
            <div className="flex items-center gap-2">
              <FiFileText className="w-3.5 h-3.5 text-indigo-400" />
              <span>Raw Content / Snippet</span>
            </div>
            <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">
              ID: {paste._id}
            </span>
          </div>

          <div className="p-4 sm:p-6 bg-zinc-950/60 overflow-x-auto">
            <pre
              style={{ fontFamily: 'var(--font-mono)' }}
              className="text-left text-zinc-200 text-xs sm:text-[14px] leading-relaxed whitespace-pre-wrap break-words"
            >
              {content}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewPage;
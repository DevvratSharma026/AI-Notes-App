import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createPaste, updatePaste, fetchPasteById } from '../redux/pasteSlice';
import { FiSave, FiCheck, FiLoader, FiX, FiFileText, FiCode } from 'react-icons/fi';
import { toast } from 'react-hot-toast';
import { FiPlus } from 'react-icons/fi';

const Home = () => {
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const pasteId = searchParams.get('pasteId');
  const dispatch = useDispatch();
  const allPastes = useSelector((state) => state.paste.pastes) || [];
  const loading = useSelector((state) => state.paste.loading);
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    if (pasteId) {
      let paste = allPastes.find((paste) => paste._id === pasteId);
      if (!paste) {
        setEditLoading(true);
        dispatch(fetchPasteById(pasteId))
          .unwrap()
          .then((data) => {
            setTitle(data.title || '');
            setValue(data.description || '');
            setEditLoading(false);
          })
          .catch(() => {
            setTitle('');
            setValue('');
            setEditLoading(false);
          });
      } else {
        setTitle(paste.title || '');
        setValue(paste.description || '');
      }
    } else {
      setTitle('');
      setValue('');
    }
  }, [pasteId, allPastes, dispatch]);

  function handleSubmit(e) {
    if (e) e.preventDefault();
    if (!title.trim() || !value.trim()) {
      toast.error('Please provide both a title and content.');
      return;
    }

    if (pasteId) {
      dispatch(updatePaste({ id: pasteId, noteData: { title, description: value } }))
        .unwrap()
        .then(() => {
          setTitle('');
          setValue('');
          setSearchParams({});
        });
    } else {
      dispatch(createPaste({ title, description: value }))
        .unwrap()
        .then(() => {
          setTitle('');
          setValue('');
          setSearchParams({});
          toast.success('Note created successfully!');
        });
    }
  }

  function handleCancelEdit() {
    setTitle('');
    setValue('');
    setSearchParams({});
  }

  // Live metrics for the SaaS status bar
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const charCount = value.length;
  const isFormValid = title.trim().length > 0 && value.trim().length > 0;

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 saas-fade-in">
      <div className="max-w-4xl mx-auto">
        
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <FiFileText className="w-4 h-4" />
              </span>
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                {pasteId ? 'Edit Note' : 'New Workspace Note'}
              </h1>
              {pasteId && (
                <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Editing Mode
                </span>
              )}
            </div>
            <p className="text-sm text-zinc-400 mt-1">
              {pasteId
                ? 'Modify your existing snippet or markdown document below.'
                : 'Capture code snippets, markdown notes, or quick documentation.'}
            </p>
          </div>

          {/* Action Buttons (Desktop top-right, full-width on mobile) */}
          <div className="flex items-center gap-2.5 self-start sm:self-auto w-full sm:w-auto">
            {pasteId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                disabled={loading || editLoading}
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium text-zinc-300 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                <FiX className="w-4 h-4" />
                Cancel
              </button>
            )}

            <button
  type="button"
  onClick={handleSubmit}
  disabled={loading || editLoading || !isFormValid}
  className="group relative flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 active:translate-y-[1px] shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] hover:shadow-[0_4px_16px_rgba(99,102,241,0.35),inset_0_1px_0_rgba(255,255,255,0.28)] ring-1 ring-inset ring-indigo-400/30 transition-all duration-150 cursor-pointer disabled:opacity-45 disabled:pointer-events-none disabled:from-zinc-800 disabled:to-zinc-800 disabled:text-zinc-400 disabled:ring-zinc-700/60 disabled:shadow-none"
>
  {loading || editLoading ? (
    <>
      <FiLoader className="w-4 h-4 animate-spin text-indigo-100" />
      <span>{pasteId ? 'Saving...' : 'Creating...'}</span>
    </>
  ) : pasteId ? (
    <>
      <FiCheck className="w-4 h-4 transition-transform duration-150 group-hover:scale-110" />
      <span>Save Changes</span>
    </>
  ) : (
    <>
      <FiPlus className="w-4 h-4 transition-transform duration-150 group-hover:rotate-90" />
      <span>Create Note</span>
    </>
  )}
</button>
          </div>
        </div>

        {/* Main Unified Editor Card */}
        <div className="saas-card rounded-2xl overflow-hidden transition-all duration-200 focus-within:border-zinc-700">
          
          {/* Title Input Section */}
          <div className="border-b border-zinc-800/80 px-4 sm:px-6 py-4 bg-zinc-900/40">
            <label htmlFor="note-title" className="sr-only">
              Note Title
            </label>
            <input
              id="note-title"
              type="text"
              placeholder="Untitled Note..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={editLoading}
              className="w-full bg-transparent text-lg sm:text-xl font-semibold text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          {/* Editor Sub-toolbar */}
          <div className="flex items-center justify-between px-4 sm:px-6 py-2 bg-zinc-950/40 border-b border-zinc-800/60 text-xs text-zinc-500">
            <div className="flex items-center gap-1.5">
              <FiCode className="w-3.5 h-3.5 text-indigo-400" />
              <span>Markdown & Plaintext Supported</span>
            </div>
            {editLoading && (
              <span className="flex items-center gap-1.5 text-indigo-400">
                <FiLoader className="w-3 h-3 animate-spin" /> Loading note...
              </span>
            )}
          </div>

          {/* Content Textarea */}
          <div className="p-4 sm:p-6">
            <label htmlFor="note-content" className="sr-only">
              Note Content
            </label>
            <textarea
              id="note-content"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder="Start typing your note, paste code, or write in Markdown..."
              disabled={editLoading}
              rows={14}
              style={{ fontFamily: 'var(--font-mono)' }}
              className="w-full bg-transparent text-sm sm:text-[15px] leading-relaxed text-zinc-200 placeholder-zinc-600 focus:outline-none resize-y min-h-[280px] sm:min-h-[380px] disabled:opacity-50"
            />
          </div>

          {/* SaaS Editor Status Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-zinc-950/60 border-t border-zinc-800/80 text-xs text-zinc-500">
            <div className="flex items-center gap-4">
              <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
              <span className="text-zinc-700">•</span>
              <span>{charCount} {charCount === 1 ? 'character' : 'characters'}</span>
            </div>
            <div className="hidden sm:block text-zinc-500">
              UTF-8 • Auto-formatted
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;
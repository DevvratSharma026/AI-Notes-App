import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPastes, deletePaste } from '../redux/pasteSlice';
import { toast } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FiEdit2,
  FiTrash2,
  FiCopy,
  FiShare2,
  FiSearch,
  FiChevronDown,
  FiZap,
  FiMessageSquare,
  FiSend,
  FiExternalLink,
  FiPlus,
  FiCalendar,
  FiFileText,
  FiX,
  FiLoader
} from 'react-icons/fi';

const markdownComponents = {
  h1: ({ children }) => <h1 className="text-lg font-semibold text-zinc-100 mt-3 mb-2">{children}</h1>,
  h2: ({ children }) => <h2 className="text-base font-semibold text-zinc-100 mt-3 mb-2">{children}</h2>,
  h3: ({ children }) => <h3 className="text-sm font-semibold text-zinc-100 mt-2 mb-1">{children}</h3>,
  p: ({ children }) => <p className="my-2">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 my-2 space-y-1">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>,
  li: ({ children }) => <li className="pl-1">{children}</li>,
  strong: ({ children }) => <strong className="font-semibold text-zinc-100">{children}</strong>,
  blockquote: ({ children }) => <blockquote className="border-l-2 border-violet-500 pl-3 my-2 text-zinc-300">{children}</blockquote>,
  code: ({ children }) => <code className="rounded bg-zinc-800 px-1 py-0.5 text-xs text-violet-200">{children}</code>,
  pre: ({ children }) => <pre className="overflow-x-auto rounded-lg bg-zinc-950 p-3 my-3 text-xs">{children}</pre>,
  table: ({ children }) => (
    <div className="overflow-x-auto my-3">
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-zinc-800">{children}</thead>,
  tr: ({ children }) => <tr className="border-b border-zinc-700">{children}</tr>,
  th: ({ children }) => <th className="px-2 py-1.5 font-semibold text-zinc-100">{children}</th>,
  td: ({ children }) => <td className="px-2 py-1.5 align-top">{children}</td>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer" className="text-violet-300 hover:text-violet-200 underline">
      {children}
    </a>
  ),
};

const MarkdownContent = ({ children }) => (
  <div className="text-sm leading-relaxed text-zinc-200">
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
      {children}
    </ReactMarkdown>
  </div>
);

const Paste = () => {
  const pastes = useSelector((state) => state.paste.pastes) || [];
  const loading = useSelector((state) => state.paste.loading);
  const error = useSelector((state) => state.paste.error);
  const [searchTerm, setSearchTerm] = useState('');
  const dispatch = useDispatch();

  // State for AI summary dropdowns
  const [openSummaryId, setOpenSummaryId] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaries, setSummaries] = useState({}); // { [noteId]: summary }

  // State for AI chat
  const [openChatId, setOpenChatId] = useState(null);
  const [chatHistories, setChatHistories] = useState({}); // { [noteId]: [{role, content}] }
  const [chatInput, setChatInput] = useState({}); // { [noteId]: string }
  const [chatLoading, setChatLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchPastes());
  }, [dispatch]);

  // Search across both title and content
  const filteredPastes = pastes.filter((paste) => {
    const query = searchTerm.toLowerCase();
    return (
      paste.title?.toLowerCase().includes(query) ||
      paste.description?.toLowerCase().includes(query)
    );
  });

  const handleDelete = (pasteId) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      dispatch(deletePaste(pasteId));
    }
  };

  const handleCopy = (content) => {
    navigator.clipboard.writeText(content);
    toast.success('Copied to clipboard!');
  };

  const handleShare = (paste) => {
    const shareUrl = `${window.location.origin}/pastes/${paste._id}`;
    if (navigator.share) {
      navigator
        .share({
          title: paste.title,
          text: paste.description,
          url: shareUrl
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success('Note link copied to clipboard!');
    }
  };

  // AI Summarization
  const handleSummarize = async (paste) => {
    if (openSummaryId === paste._id) {
      setOpenSummaryId(null);
      return;
    }
    setOpenSummaryId(paste._id);
    if (summaries[paste._id]) return;
    setSummaryLoading(true);
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/ai/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: paste.description })
      });
      const data = await res.json();
      if (data.success) {
        setSummaries((prev) => ({ ...prev, [paste._id]: data.summary }));
      } else {
        toast.error(data.message || 'Summarization failed');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setSummaryLoading(false);
    }
  };

  // AI Chat
  const handleAskAI = (paste) => {
    if (openChatId === paste._id) {
      setOpenChatId(null);
      return;
    }
    setOpenChatId(paste._id);
    if (!chatHistories[paste._id]) {
      setChatHistories((prev) => ({ ...prev, [paste._id]: [] }));
    }
  };

  const handleChatInputChange = (noteId, value) => {
    setChatInput((prev) => ({ ...prev, [noteId]: value }));
  };

  const handleSendChat = async (paste) => {
    const noteId = paste._id;
    const question = (chatInput[noteId] || '').trim();
    if (!question || chatLoading) return;

    setChatLoading(true);
    const history = chatHistories[noteId] || [];
    setChatHistories((prev) => ({
      ...prev,
      [noteId]: [...history, { role: 'user', content: question }]
    }));
    setChatInput((prev) => ({ ...prev, [noteId]: '' }));

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          description: paste.description,
          question,
          history
        })
      });
      const data = await res.json();
      if (data.success) {
        setChatHistories((prev) => ({
          ...prev,
          [noteId]: [...(prev[noteId] || []), { role: 'assistant', content: data.answer }]
        }));
      } else {
        toast.error(data.message || 'AI chat failed');
      }
    } catch (err) {
      toast.error('Network error');
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-10 saas-fade-in">
      <div className="max-w-4xl mx-auto">
        
        {/* Top Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                Workspace Notes
              </h1>
              <span className="px-2.5 py-0.5 text-xs font-medium rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700/80">
                {pastes.length}
              </span>
            </div>
            <p className="text-sm text-zinc-400 mt-1">
              Search, manage, and analyze your saved snippets with AI.
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white bg-gradient-to-b from-indigo-500 to-indigo-600 hover:from-indigo-400 hover:to-indigo-500 shadow-[0_1px_2px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.22)] ring-1 ring-inset ring-indigo-400/30 transition-all self-start sm:self-auto"
          >
            <FiPlus className="w-4 h-4" />
            <span>New Note</span>
          </Link>
        </div>

        {/* SaaS Search Bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <FiSearch className="w-4 h-4 text-zinc-500" />
          </div>
          <input
            type="text"
            placeholder="Search notes by title or content..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-10 py-2.5 bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <FiX className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm text-center">
            {error}
          </div>
        )}

        {/* Loading Skeletons */}
        {loading && pastes.length === 0 ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="saas-card rounded-2xl p-5 animate-pulse space-y-3"
              >
                <div className="flex justify-between">
                  <div className="h-5 w-1/3 bg-zinc-800 rounded" />
                  <div className="h-4 w-20 bg-zinc-800 rounded" />
                </div>
                <div className="h-20 w-full bg-zinc-950/70 rounded-xl" />
                <div className="flex gap-2 pt-1">
                  <div className="h-8 w-24 bg-zinc-800 rounded-lg" />
                  <div className="h-8 w-24 bg-zinc-800 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredPastes.length === 0 ? (
          /* Clean Empty State */
          <div className="saas-card rounded-2xl p-10 sm:p-14 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 mb-4">
              <FiFileText className="w-5 h-5" />
            </div>
            <h3 className="text-base font-medium text-zinc-200">
              {searchTerm ? 'No matching notes found' : 'No notes yet'}
            </h3>
            <p className="text-sm text-zinc-500 mt-1 max-w-sm mx-auto">
              {searchTerm
                ? `We couldn't find any notes matching "${searchTerm}". Try a different keyword.`
                : 'Create your first code snippet or markdown note to start building your workspace.'}
            </p>
            {searchTerm ? (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 transition-colors cursor-pointer"
              >
                Clear Search
              </button>
            ) : (
              <Link
                to="/"
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-colors"
              >
                <FiPlus className="w-4 h-4" /> Create First Note
              </Link>
            )}
          </div>
        ) : (
          /* Notes Feed */
          <div className="space-y-4">
            {filteredPastes.map((paste) => {
              const isSummaryOpen = openSummaryId === paste._id;
              const isChatOpen = openChatId === paste._id;

              return (
                <article
                  key={paste._id}
                  className="saas-card rounded-2xl overflow-hidden transition-all duration-200 hover:border-zinc-700/90"
                >
                  <div className="p-4 sm:p-5">
                    {/* Card Header: Title & Date */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                      <Link
                        to={`/pastes/${paste._id}`}
                        className="text-base sm:text-lg font-semibold text-zinc-100 hover:text-indigo-400 transition-colors line-clamp-1"
                      >
                        {paste.title}
                      </Link>
                      <div className="flex items-center gap-1.5 text-xs text-zinc-500 shrink-0">
                        <FiCalendar className="w-3.5 h-3.5" />
                        <time dateTime={paste.createdAt}>
                          {new Date(paste.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </time>
                      </div>
                    </div>

                    {/* Code / Content Preview */}
                    <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-3.5 mb-4 max-h-36 overflow-y-auto">
                      <pre
                        style={{ fontFamily: 'var(--font-mono)' }}
                        className="text-left text-zinc-300 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words"
                      >
                        {paste.description.length > 260
                          ? `${paste.description.substring(0, 260)}...`
                          : paste.description}
                      </pre>
                    </div>

                    {/* Action Toolbar: AI Actions on Left, Note Controls on Right */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      {/* AI Feature Pills */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSummarize(paste)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                            isSummaryOpen
                              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                              : 'bg-indigo-500/10 text-indigo-300 border-indigo-500/20 hover:bg-indigo-500/20 hover:border-indigo-500/35'
                          }`}
                        >
                          <FiZap className="w-3.5 h-3.5" />
                          <span>Summarize</span>
                          <FiChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isSummaryOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleAskAI(paste)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer ${
                            isChatOpen
                              ? 'bg-violet-500/20 text-violet-300 border-violet-500/40'
                              : 'bg-violet-500/10 text-violet-300 border-violet-500/20 hover:bg-violet-500/20 hover:border-violet-500/35'
                          }`}
                        >
                          <FiMessageSquare className="w-3.5 h-3.5" />
                          <span>Ask AI</span>
                          <FiChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              isChatOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {/* Standard CRUD / Share Actions */}
                      <div className="flex items-center gap-1 sm:gap-1.5">
                        <Link
                          to={`/pastes/${paste._id}`}
                          title="View full note"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 border border-transparent hover:border-zinc-700/80 transition-colors"
                        >
                          <FiExternalLink className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">View</span>
                        </Link>

                        <Link
                          to={`/?pasteId=${paste._id}`}
                          title="Edit note"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 border border-transparent hover:border-zinc-700/80 transition-colors"
                        >
                          <FiEdit2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Edit</span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleCopy(paste.description)}
                          title="Copy content"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 border border-transparent hover:border-zinc-700/80 transition-colors cursor-pointer"
                        >
                          <FiCopy className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Copy</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleShare(paste)}
                          title="Share note"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/80 border border-transparent hover:border-zinc-700/80 transition-colors cursor-pointer"
                        >
                          <FiShare2 className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Share</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(paste._id)}
                          title="Delete note"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-colors cursor-pointer"
                        >
                          <FiTrash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* AI Summary Drawer */}
                    {isSummaryOpen && (
                      <div className="mt-4 rounded-xl bg-indigo-950/20 border border-indigo-500/25 p-4 saas-fade-in">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                            <FiZap className="w-3.5 h-3.5" />
                            <span>AI Summary</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setOpenSummaryId(null)}
                            className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
                          >
                            <FiX className="w-4 h-4" />
                          </button>
                        </div>

                        {summaryLoading && !summaries[paste._id] ? (
                          <div className="flex items-center gap-2 text-sm text-indigo-300/80 py-1">
                            <FiLoader className="w-4 h-4 animate-spin" />
                            <span>Generating concise summary...</span>
                          </div>
                        ) : summaries[paste._id] ? (
                          <MarkdownContent>{summaries[paste._id]}</MarkdownContent>
                        ) : null}
                      </div>
                    )}

                    {/* AI Chat Drawer */}
                    {isChatOpen && (
                      <div className="mt-4 rounded-xl bg-zinc-950/70 border border-violet-500/25 p-4 saas-fade-in">
                        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-zinc-800/80">
                          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-300">
                            <FiMessageSquare className="w-3.5 h-3.5" />
                            <span>Ask AI about this note</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setOpenChatId(null)}
                            className="text-zinc-500 hover:text-zinc-300 cursor-pointer"
                          >
                            <FiX className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Chat Messages Stream */}
                        <div className="max-h-60 overflow-y-auto space-y-2.5 mb-3 pr-1 flex flex-col">
                          {(chatHistories[paste._id] || []).length === 0 && (
                            <p className="text-xs text-zinc-500 py-2">
                              Ask a question, request an explanation, or extract action items from this note.
                            </p>
                          )}

                          {(chatHistories[paste._id] || []).map((msg, idx) => (
                            <div
                              key={idx}
                              className={`max-w-[85%] rounded-xl px-3.5 py-2 text-sm leading-relaxed ${
                                msg.role === 'user'
                                  ? 'bg-indigo-600 text-white self-end'
                                  : 'bg-zinc-900 border border-zinc-800 text-zinc-200 self-start'
                              }`}
                            >
                              {msg.role === 'assistant'
                                ? <MarkdownContent>{msg.content}</MarkdownContent>
                                : msg.content}
                            </div>
                          ))}

                          {chatLoading && (
                            <div className="self-start inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-violet-300">
                              <FiLoader className="w-3.5 h-3.5 animate-spin" />
                              <span>Thinking...</span>
                            </div>
                          )}
                        </div>

                        {/* Chat Input Form */}
                        <form
                          className="flex items-center gap-2"
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendChat(paste);
                          }}
                        >
                          <input
                            type="text"
                            placeholder="Ask a follow-up question..."
                            value={chatInput[paste._id] || ''}
                            onChange={(e) => handleChatInputChange(paste._id, e.target.value)}
                            disabled={chatLoading}
                            autoFocus
                            className="flex-1 px-3.5 py-2 bg-zinc-900 border border-zinc-800 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20 rounded-lg text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none disabled:opacity-50"
                          />
                          <button
                            type="submit"
                            disabled={chatLoading || !(chatInput[paste._id] || '').trim()}
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium text-white bg-violet-600 hover:bg-violet-500 transition-colors cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                          >
                            <FiSend className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Send</span>
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Paste;
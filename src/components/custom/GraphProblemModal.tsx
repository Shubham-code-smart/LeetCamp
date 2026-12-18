'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  CheckSquare,
  Square,
  Star,
  Zap,
  Plus,
  Trash2,
  Send,
  Edit2,
} from 'lucide-react';
import { CustomGraphProblem, PLATFORM_META, PlatformType, SubmissionRecord } from './graphUtils';

interface GraphProblemModalProps {
  problem: CustomGraphProblem | null;
  categories: string[];
  isSolved: boolean;
  isFavorite: boolean;
  isRevision: boolean;
  difficulty?: 'Easy' | 'Medium' | 'Hard';
  notes: string;
  tags: string[];
  companies: string[];
  submissions: SubmissionRecord[];
  onClose: () => void;
  onToggleSolved: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onToggleRevision: (id: string) => void;
  onChangeDifficulty: (id: string, diff: 'Easy' | 'Medium' | 'Hard') => void;
  onChangeCategory: (id: string, category: string) => void;
  onSaveNotes: (id: string, notes: string) => void;
  onAddTag: (id: string, tag: string) => void;
  onRemoveTag: (id: string, tag: string) => void;
  onAddSubmission: (id: string, sub: Omit<SubmissionRecord, 'id' | 'submittedAt'>) => void;
  onDeleteSubmission: (id: string, subId: string) => void;
  onEditProblem: (problem: CustomGraphProblem) => void;
  onDeleteProblem: (id: string) => void;
}

export function GraphProblemModal({
  problem,
  categories,
  isSolved,
  isFavorite,
  isRevision,
  difficulty,
  notes,
  tags,
  companies,
  submissions,
  onClose,
  onToggleSolved,
  onToggleFavorite,
  onToggleRevision,
  onChangeDifficulty,
  onChangeCategory,
  onSaveNotes,
  onAddTag,
  onRemoveTag,
  onAddSubmission,
  onDeleteSubmission,
  onEditProblem,
  onDeleteProblem,
}: GraphProblemModalProps) {
  const [noteDraft, setNoteDraft] = useState(notes);
  const [tagDraft, setTagDraft] = useState('');
  const [showSubForm, setShowSubForm] = useState(false);
  const [subStatus, setSubStatus] = useState<'Solved' | 'Attempted' | 'Revisit'>('Solved');
  const [subLang, setSubLang] = useState('C++');
  const [subTime, setSubTime] = useState('');
  const [subSpace, setSubSpace] = useState('');
  const [subUrl, setSubUrl] = useState('');
  const [subNotes, setSubNotes] = useState('');

  useEffect(() => {
    setNoteDraft(notes);
    setTagDraft('');
    setShowSubForm(false);
    setSubStatus('Solved');
    setSubLang('C++');
    setSubTime('');
    setSubSpace('');
    setSubUrl('');
    setSubNotes('');
  }, [problem?.id, notes]);

  if (!problem) return null;

  const platform: PlatformType = problem.platform || 'custom';
  const platMeta = PLATFORM_META[platform];
  const currentDiff = difficulty || problem.difficulty || 'Medium';

  const handleLogSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSubmission(problem.id, {
      status: subStatus,
      language: subLang.trim() || 'C++',
      timeComplexity: subTime.trim() || undefined,
      spaceComplexity: subSpace.trim() || undefined,
      submissionUrl: subUrl.trim() || undefined,
      notes: subNotes.trim() || undefined,
    });
    setShowSubForm(false);
    setSubTime('');
    setSubSpace('');
    setSubUrl('');
    setSubNotes('');
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div
        className="data-surface max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2 py-0.5 text-[11px] font-medium rounded border ${platMeta.badgeClass}`}>
                {platMeta.label}
              </span>
              <span className={`chip chip-${currentDiff.toLowerCase()} text-[11px]`}>{currentDiff}</span>
              <span className="px-2 py-0.5 text-[11px] rounded bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                {problem.category || 'Graph Basics'}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] leading-snug">{problem.title}</h2>
            <a
              href={problem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--accent-green)] hover:underline break-all"
            >
              <span>Open Problem</span>
              <ExternalLink size={12} />
            </a>
          </div>
          <button onClick={onClose} className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]">
            <X size={18} />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onToggleSolved(problem.id)}
            className={`px-3 py-1.5 rounded text-xs font-medium border flex items-center gap-1.5 transition-colors ${
              isSolved
                ? 'bg-[var(--accent-green-dim)] border-[var(--accent-green)]/40 text-[var(--accent-green)]'
                : 'bg-[var(--bg-surface-raised)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isSolved ? <CheckSquare size={14} /> : <Square size={14} />}
            <span>{isSolved ? 'Solved' : 'Mark Solved'}</span>
          </button>

          <button
            onClick={() => onToggleFavorite(problem.id)}
            className={`px-3 py-1.5 rounded text-xs border flex items-center gap-1.5 ${
              isFavorite
                ? 'bg-[var(--accent-green-dim)] border-[var(--accent-green)]/40 text-[var(--accent-green)]'
                : 'bg-[var(--bg-surface-raised)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Star size={13} className={isFavorite ? 'fill-[var(--accent-green)]' : ''} />
            <span>Favorite</span>
          </button>

          <button
            onClick={() => onToggleRevision(problem.id)}
            className={`px-3 py-1.5 rounded text-xs border flex items-center gap-1.5 ${
              isRevision
                ? 'bg-[#f59e0b]/15 border-[#f59e0b]/40 text-[#f59e0b]'
                : 'bg-[var(--bg-surface-raised)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Zap size={13} />
            <span>Revision</span>
          </button>

          <select
            value={currentDiff}
            onChange={(e) => onChangeDifficulty(problem.id, e.target.value as 'Easy' | 'Medium' | 'Hard')}
            className="px-2.5 py-1.5 rounded text-xs bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
          >
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            value={problem.category || 'Graph Basics'}
            onChange={(e) => onChangeCategory(problem.id, e.target.value)}
            className="px-2.5 py-1.5 rounded text-xs bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <div className="ml-auto flex items-center gap-1.5">
            <button
              onClick={() => {
                onClose();
                onEditProblem(problem);
              }}
              className="p-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              title="Edit problem"
            >
              <Edit2 size={13} />
            </button>
            <button
              onClick={() => {
                onClose();
                onDeleteProblem(problem.id);
              }}
              className="p-1.5 rounded border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--diff-hard)]"
              title="Delete problem"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        {/* Companies */}
        {companies.length > 0 && (
          <div className="space-y-1.5">
            <label className="label-caps block">Companies</label>
            <div className="flex flex-wrap gap-1.5">
              {companies.map((c, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 text-[11px] rounded bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Tags */}
        <div className="space-y-1.5">
          <label className="label-caps block">Tags</label>
          <div className="flex flex-wrap items-center gap-1.5">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 text-[11px] rounded bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)] flex items-center gap-1"
              >
                #{tag}
                <button onClick={() => onRemoveTag(problem.id, tag)} className="hover:text-[var(--diff-hard)]">
                  <X size={10} />
                </button>
              </span>
            ))}
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && tagDraft.trim()) {
                    e.preventDefault();
                    onAddTag(problem.id, tagDraft.trim());
                    setTagDraft('');
                  }
                }}
                placeholder="Add tag..."
                className="bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] px-2 py-0.5 rounded text-xs text-[var(--text-primary)] w-28 outline-none focus:border-[var(--accent-green)]"
              />
              <button
                onClick={() => {
                  if (tagDraft.trim()) {
                    onAddTag(problem.id, tagDraft.trim());
                    setTagDraft('');
                  }
                }}
                className="px-2 py-0.5 text-xs border border-[var(--border-subtle)] rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Submissions Section */}
        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <label className="label-caps">Submissions ({submissions.length})</label>
            <button
              onClick={() => setShowSubForm(!showSubForm)}
              className="btn-primary py-1 px-3 text-xs flex items-center gap-1"
            >
              <Plus size={12} />
              <span>Log Submission</span>
            </button>
          </div>

          {showSubForm && (
            <form
              onSubmit={handleLogSubmission}
              className="p-3.5 rounded bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] space-y-3"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <select
                  value={subStatus}
                  onChange={(e) => setSubStatus(e.target.value as 'Solved' | 'Attempted' | 'Revisit')}
                  className="bg-[var(--bg-base)] border border-[var(--border-subtle)] px-2 py-1.5 rounded text-xs text-[var(--text-primary)]"
                >
                  <option value="Solved">Solved</option>
                  <option value="Attempted">Attempted</option>
                  <option value="Revisit">Revisit</option>
                </select>
                <input
                  type="text"
                  value={subLang}
                  onChange={(e) => setSubLang(e.target.value)}
                  placeholder="Language (e.g. C++)"
                  className="bg-[var(--bg-base)] border border-[var(--border-subtle)] px-2 py-1.5 rounded text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={subTime}
                  onChange={(e) => setSubTime(e.target.value)}
                  placeholder="Time: O(V+E)"
                  className="bg-[var(--bg-base)] border border-[var(--border-subtle)] px-2 py-1.5 rounded text-xs text-[var(--text-primary)]"
                />
                <input
                  type="text"
                  value={subSpace}
                  onChange={(e) => setSubSpace(e.target.value)}
                  placeholder="Space: O(V)"
                  className="bg-[var(--bg-base)] border border-[var(--border-subtle)] px-2 py-1.5 rounded text-xs text-[var(--text-primary)]"
                />
              </div>
              <input
                type="url"
                value={subUrl}
                onChange={(e) => setSubUrl(e.target.value)}
                placeholder="Submission URL (optional)"
                className="w-full bg-[var(--bg-base)] border border-[var(--border-subtle)] px-2.5 py-1.5 rounded text-xs text-[var(--text-primary)]"
              />
              <input
                type="text"
                value={subNotes}
                onChange={(e) => setSubNotes(e.target.value)}
                placeholder="Approach / submission note (optional)"
                className="w-full bg-[var(--bg-base)] border border-[var(--border-subtle)] px-2.5 py-1.5 rounded text-xs text-[var(--text-primary)]"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowSubForm(false)}
                  className="px-3 py-1 text-xs border border-[var(--border-subtle)] rounded text-[var(--text-secondary)]"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary px-3 py-1 text-xs flex items-center gap-1">
                  <Send size={11} />
                  <span>Save Submission</span>
                </button>
              </div>
            </form>
          )}

          {submissions.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No submissions logged yet.</p>
          ) : (
            <div className="space-y-2 max-h-44 overflow-y-auto">
              {submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="p-2.5 rounded bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] flex items-start justify-between gap-2 text-xs"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-semibold ${
                          sub.status === 'Solved'
                            ? 'text-[var(--accent-green)]'
                            : sub.status === 'Revisit'
                            ? 'text-[#f59e0b]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {sub.status}
                      </span>
                      <span className="mono text-[var(--text-primary)]">{sub.language}</span>
                      {sub.timeComplexity && <span className="mono text-[var(--text-muted)]">T: {sub.timeComplexity}</span>}
                      {sub.spaceComplexity && <span className="mono text-[var(--text-muted)]">S: {sub.spaceComplexity}</span>}
                      <span className="text-[10px] text-[var(--text-muted)]">{sub.submittedAt}</span>
                    </div>
                    {sub.notes && <p className="text-[var(--text-secondary)]">{sub.notes}</p>}
                    {sub.submissionUrl && (
                      <a
                        href={sub.submissionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--accent-green)] hover:underline"
                      >
                        <span>View Submission</span>
                        <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                  <button
                    onClick={() => onDeleteSubmission(problem.id, sub.id)}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--diff-hard)]"
                    title="Delete submission"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notes Section */}
        <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between">
            <label className="label-caps">Notes & Intuition</label>
            <button
              onClick={() => onSaveNotes(problem.id, noteDraft)}
              className="text-xs text-[var(--accent-green)] hover:underline"
            >
              Save Notes
            </button>
          </div>
          <textarea
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            placeholder="Write your approach, edge cases, or bootcamp notes..."
            className="w-full h-28 bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] px-3 py-2 rounded text-xs outline-none resize-none"
          />
        </div>
      </div>
    </div>
  );
}

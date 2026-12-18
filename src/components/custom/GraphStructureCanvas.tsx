'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Plus,
  ExternalLink,
  CheckSquare,
  Square,
  Star,
  StickyNote,
  Zap,
  ChevronDown,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  ArrowDownUp,
  ArrowLeftRight,
  GitBranch,
} from 'lucide-react';
import { CustomGraphProblem, CustomTopicNode, PLATFORM_META, PlatformType, SubmissionRecord } from './graphUtils';

interface GraphStructureCanvasProps {
  problems: CustomGraphProblem[];
  categories: string[];
  customTopics: CustomTopicNode[];
  solvedMap: Record<string, boolean>;
  favoriteMap: Record<string, boolean>;
  notesMap: Record<string, string>;
  difficultyMap: Record<string, 'Easy' | 'Medium' | 'Hard'>;
  revisionMap: Record<string, boolean>;
  submissionsMap: Record<string, SubmissionRecord[]>;
  onSelectProblem: (problem: CustomGraphProblem) => void;
  onToggleSolved: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onAddProblemInTopic: (topicName: string) => void;
  onAddTopic: () => void;
}

interface NodePos {
  x: number;
  y: number;
}

const ROOT_ID = '__graph_root__';

export function GraphStructureCanvas({
  problems,
  categories,
  customTopics,
  solvedMap,
  favoriteMap,
  notesMap,
  difficultyMap,
  revisionMap,
  submissionsMap,
  onSelectProblem,
  onToggleSolved,
  onToggleFavorite,
  onAddProblemInTopic,
  onAddTopic,
}: GraphStructureCanvasProps) {
  const [direction, setDirection] = useState<'TB' | 'LR'>('TB');
  const [collapsedTopics, setCollapsedTopics] = useState<Record<string, boolean>>({});
  const [manualPositions, setManualPositions] = useState<Record<string, NodePos>>({});
  const [zoom, setZoom] = useState(0.92);
  const [pan, setPan] = useState<NodePos>({ x: 40, y: 24 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState(false);
  const dragStartRef = useRef<{ mouseX: number; mouseY: number; origX: number; origY: number } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('leetcamp_graph_node_positions');
      if (saved) setManualPositions(JSON.parse(saved));
    } catch {}
    const containerW = containerRef.current?.clientWidth || 0;
    if (containerW > 0) {
      const contentW = canvasWidth * 0.92;
      const centeredX = containerW > contentW ? Math.round((containerW - contentW) / 2) : 24;
      setPan({ x: centeredX, y: 24 });
    }
  }, []);

  const saveManualPositions = (next: Record<string, NodePos>) => {
    setManualPositions(next);
    try {
      localStorage.setItem('leetcamp_graph_node_positions', JSON.stringify(next));
    } catch {}
  };

  // Group problems by category
  const problemsByCategory = useMemo(() => {
    const map: Record<string, CustomGraphProblem[]> = {};
    for (const cat of categories) {
      map[cat] = [];
    }
    for (const prob of problems) {
      const cat = prob.category && map[prob.category] !== undefined ? prob.category : prob.category || 'Other';
      if (!map[cat]) map[cat] = [];
      map[cat].push(prob);
    }
    return map;
  }, [problems, categories]);

  const activeCategories = useMemo(() => {
    const customNames = new Set(customTopics.map((t) => t.name));
    return Object.keys(problemsByCategory).filter(
      (cat) => problemsByCategory[cat].length > 0 || customNames.has(cat)
    );
  }, [problemsByCategory, customTopics]);

  // Compute hierarchical positions
  const { autoPositions, edges, canvasWidth, canvasHeight } = useMemo(() => {
    const pos: Record<string, NodePos> = {};
    const edgeList: Array<{ from: string; to: string; fromType: 'root' | 'topic'; toType: 'topic' | 'question' }> = [];

    if (direction === 'TB') {
      const colWidth = 280;
      const colGap = 28;
      const totalCols = Math.max(activeCategories.length, 1);
      const totalWidth = totalCols * colWidth + (totalCols - 1) * colGap;
      const rootX = Math.max(totalWidth / 2 - 130, 40);
      pos[ROOT_ID] = { x: rootX, y: 24 };

      let maxY = 260;
      activeCategories.forEach((cat, idx) => {
        const topicId = `topic:${cat}`;
        const topicX = idx * (colWidth + colGap) + 24;
        const topicY = 165;
        pos[topicId] = { x: topicX, y: topicY };

        const customMeta = customTopics.find((t) => t.name === cat);
        const parentId =
          customMeta?.parentTopic && activeCategories.includes(customMeta.parentTopic)
            ? `topic:${customMeta.parentTopic}`
            : ROOT_ID;
        edgeList.push({
          from: parentId,
          to: topicId,
          fromType: parentId === ROOT_ID ? 'root' : 'topic',
          toType: 'topic',
        });

        const isCollapsed = !!collapsedTopics[cat];
        if (!isCollapsed) {
          const probs = problemsByCategory[cat] || [];
          probs.forEach((p, pIdx) => {
            const qId = `q:${p.id}`;
            const qY = 305 + pIdx * 108;
            pos[qId] = { x: topicX, y: qY };
            edgeList.push({ from: topicId, to: qId, fromType: 'topic', toType: 'question' });
            if (qY + 120 > maxY) maxY = qY + 120;
          });
        }
      });

      return {
        autoPositions: pos,
        edges: edgeList,
        canvasWidth: Math.max(totalWidth + 120, 960),
        canvasHeight: Math.max(maxY + 80, 560),
      };
    } else {
      // LR (Left-to-Right)
      let currentY = 32;
      const topicPositions: Array<{ cat: string; y: number }> = [];
      let maxQCount = 1;

      activeCategories.forEach((cat) => {
        const probs = collapsedTopics[cat] ? [] : problemsByCategory[cat] || [];
        const rows = Math.max(probs.length, 1);
        if (probs.length > maxQCount) maxQCount = probs.length;
        const blockHeight = rows * 104;
        const topicY = currentY + Math.max((blockHeight - 92) / 2, 0);
        const topicId = `topic:${cat}`;
        pos[topicId] = { x: 320, y: topicY };
        topicPositions.push({ cat, y: topicY });

        const customMeta = customTopics.find((t) => t.name === cat);
        const parentId =
          customMeta?.parentTopic && activeCategories.includes(customMeta.parentTopic)
            ? `topic:${customMeta.parentTopic}`
            : ROOT_ID;
        edgeList.push({
          from: parentId,
          to: topicId,
          fromType: parentId === ROOT_ID ? 'root' : 'topic',
          toType: 'topic',
        });

        probs.forEach((p, pIdx) => {
          const qId = `q:${p.id}`;
          pos[qId] = { x: 660, y: currentY + pIdx * 104 };
          edgeList.push({ from: topicId, to: qId, fromType: 'topic', toType: 'question' });
        });

        currentY += blockHeight + 36;
      });

      const rootY = Math.max(currentY / 2 - 50, 40);
      pos[ROOT_ID] = { x: 24, y: rootY };

      return {
        autoPositions: pos,
        edges: edgeList,
        canvasWidth: 1020,
        canvasHeight: Math.max(currentY + 60, 560),
      };
    }
  }, [activeCategories, problemsByCategory, customTopics, collapsedTopics, direction]);

  const getPos = (id: string): NodePos => manualPositions[id] || autoPositions[id] || { x: 40, y: 40 };

  const handleMouseDownCanvas = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setIsPanning(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleMouseDownNode = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    const cur = getPos(nodeId);
    setDraggingNodeId(nodeId);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      origX: cur.x,
      origY: cur.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.mouseX;
    const dy = e.clientY - dragStartRef.current.mouseY;

    if (draggingNodeId) {
      const nextPos = {
        x: Math.round(dragStartRef.current.origX + dx / zoom),
        y: Math.round(dragStartRef.current.origY + dy / zoom),
      };
      setManualPositions((prev) => ({ ...prev, [draggingNodeId]: nextPos }));
    } else if (isPanning) {
      setPan({
        x: dragStartRef.current.origX + dx,
        y: dragStartRef.current.origY + dy,
      });
    }
  };

  const handleMouseUp = () => {
    if (draggingNodeId) {
      saveManualPositions(manualPositions);
    }
    setDraggingNodeId(null);
    setIsPanning(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.08 : -0.08;
      setZoom((z) => Math.min(1.6, Math.max(0.4, Number((z + delta).toFixed(2)))));
    }
  };

  const resetView = () => {
    const containerW = containerRef.current?.clientWidth || 1200;
    const contentW = canvasWidth * 0.92;
    const centeredX = containerW > contentW ? Math.round((containerW - contentW) / 2) : 24;
    setZoom(0.92);
    setPan({ x: centeredX, y: 24 });
  };

  const autoArrange = () => {
    saveManualPositions({});
    resetView();
  };

  const totalSolved = problems.filter((p) => solvedMap[p.id]).length;

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 data-surface flex flex-col overflow-hidden'
          : 'data-surface overflow-hidden'
      }
    >
      {/* Graph Toolbar */}
      <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-raised)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <GitBranch size={14} className="text-[var(--accent-green)]" />
          <span className="font-medium text-[var(--text-primary)]">Interactive Graph Structure</span>
          <span className="text-[var(--text-muted)] hidden sm:inline">
            • Drag nodes to arrange, drag canvas to pan, click any question node for submissions & notes
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={onAddTopic}
            className="px-2.5 py-1 rounded text-xs bg-[var(--accent-green-dim)] text-[var(--accent-green)] border border-[var(--accent-green)]/30 hover:border-[var(--accent-green)] flex items-center gap-1"
          >
            <Plus size={12} />
            <span>Add Topic / Day</span>
          </button>

          <button
            onClick={() => setDirection((d) => (d === 'TB' ? 'LR' : 'TB'))}
            className="px-2.5 py-1 rounded text-xs bg-[var(--bg-base)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1"
            title="Switch layout direction"
          >
            {direction === 'TB' ? <ArrowDownUp size={12} /> : <ArrowLeftRight size={12} />}
            <span>{direction}</span>
          </button>

          <button
            onClick={autoArrange}
            className="px-2.5 py-1 rounded text-xs bg-[var(--bg-base)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1"
            title="Reset node positions"
          >
            <RotateCcw size={12} />
            <span>Auto-Arrange</span>
          </button>

          <div className="flex items-center border border-[var(--border-subtle)] rounded bg-[var(--bg-base)]">
            <button
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.1).toFixed(2))))}
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title="Zoom out"
            >
              <ZoomOut size={13} />
            </button>
            <span className="px-1.5 text-[11px] mono text-[var(--text-muted)]">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.1).toFixed(2))))}
              className="p-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title="Zoom in"
            >
              <ZoomIn size={13} />
            </button>
            <button
              onClick={resetView}
              className="p-1 border-l border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              title="Fit & center graph"
            >
              <Maximize2 size={12} />
            </button>
          </div>

          <button
            onClick={() => setIsFullscreen((f) => !f)}
            className={`px-2.5 py-1 rounded text-xs border flex items-center gap-1 ${
              isFullscreen
                ? 'bg-[var(--accent-green-dim)] border-[var(--accent-green)]/40 text-[var(--accent-green)]'
                : 'bg-[var(--bg-base)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            title={isFullscreen ? 'Exit fullscreen' : 'Expand graph to full screen'}
          >
            <Maximize2 size={12} />
            <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Canvas */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDownCanvas}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        className={`relative w-full overflow-hidden select-none cursor-grab active:cursor-grabbing ${
          isFullscreen ? 'flex-1' : 'h-[calc(100vh-220px)] min-h-[640px]'
        }`}
        style={{
          backgroundColor: 'var(--bg-base)',
          backgroundImage: 'radial-gradient(var(--border-subtle) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            width: `${canvasWidth}px`,
            height: `${canvasHeight}px`,
            position: 'relative',
          }}
        >
          {/* SVG Edges */}
          <svg
            width={canvasWidth}
            height={canvasHeight}
            className="absolute inset-0 pointer-events-none overflow-visible"
          >
            {edges.map((edge, idx) => {
              const p1 = getPos(edge.from);
              const p2 = getPos(edge.to);

              const w1 = edge.fromType === 'root' ? 260 : 272;
              const h1 = edge.fromType === 'root' ? 88 : 96;
              const w2 = 272;
              const h2 = edge.toType === 'topic' ? 96 : 86;

              let x1 = p1.x + w1 / 2;
              let y1 = p1.y + h1;
              let x2 = p2.x + w2 / 2;
              let y2 = p2.y;
              let pathD = '';

              if (direction === 'TB') {
                const midY = (y1 + y2) / 2;
                pathD = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
              } else {
                x1 = p1.x + w1;
                y1 = p1.y + h1 / 2;
                x2 = p2.x;
                y2 = p2.y + h2 / 2;
                const midX = (x1 + x2) / 2;
                pathD = `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
              }

              const isTopicEdge = edge.toType === 'topic';
              return (
                <path
                  key={`${edge.from}-${edge.to}-${idx}`}
                  d={pathD}
                  fill="none"
                  stroke={isTopicEdge ? 'var(--accent-green)' : 'var(--border-strong)'}
                  strokeOpacity={isTopicEdge ? 0.55 : 0.85}
                  strokeWidth={isTopicEdge ? 2 : 1.5}
                />
              );
            })}
          </svg>

          {/* Root Node */}
          {(() => {
            const rootPos = getPos(ROOT_ID);
            return (
              <div
                onMouseDown={(e) => handleMouseDownNode(e, ROOT_ID)}
                style={{ left: rootPos.x, top: rootPos.y, width: 260 }}
                className="absolute data-surface p-3.5 border-[var(--accent-green)]/40 shadow-lg cursor-move"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">Graph Algorithms</span>
                  <span className="text-[11px] mono text-[var(--accent-green)] font-semibold">
                    {totalSolved}/{problems.length}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  {activeCategories.length} topics • Bootcamp graph root
                </p>
                <div className="mt-2 h-1.5 w-full rounded bg-[var(--bg-surface-raised)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--accent-green)] transition-all"
                    style={{ width: `${problems.length ? Math.round((totalSolved / problems.length) * 100) : 0}%` }}
                  />
                </div>
              </div>
            );
          })()}

          {/* Topic / Day Nodes */}
          {activeCategories.map((cat) => {
            const topicId = `topic:${cat}`;
            const pos = getPos(topicId);
            const catProbs = problemsByCategory[cat] || [];
            const catSolved = catProbs.filter((p) => solvedMap[p.id]).length;
            const isCollapsed = !!collapsedTopics[cat];
            const customMeta = customTopics.find((t) => t.name === cat);

            return (
              <div
                key={topicId}
                onMouseDown={(e) => handleMouseDownNode(e, topicId)}
                style={{ left: pos.x, top: pos.y, width: 272 }}
                className="absolute data-surface p-3 border-[var(--border-strong)] hover:border-[var(--accent-green)]/60 transition-colors cursor-move"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCollapsedTopics((prev) => ({ ...prev, [cat]: !prev[cat] }));
                      }}
                      className="p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      title={isCollapsed ? 'Expand questions' : 'Collapse questions'}
                    >
                      {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                    </button>
                    <span className="text-xs font-bold text-[var(--text-primary)] truncate">{cat}</span>
                  </div>
                  <span className="text-[11px] mono text-[var(--accent-green)] shrink-0">
                    {catSolved}/{catProbs.length}
                  </span>
                </div>

                {customMeta?.dayLabel && (
                  <p className="text-[10px] text-[var(--text-muted)] mt-0.5 pl-5">{customMeta.dayLabel}</p>
                )}

                <div className="mt-2.5 flex items-center justify-between gap-2 pl-5">
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {catProbs.length} {catProbs.length === 1 ? 'question' : 'questions'}
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddProblemInTopic(cat);
                    }}
                    className="px-2 py-0.5 rounded text-[10px] bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--accent-green)] hover:border-[var(--accent-green)] flex items-center gap-1"
                  >
                    <Plus size={10} />
                    <span>Add Question</span>
                  </button>
                </div>
              </div>
            );
          })}

          {/* Question Nodes */}
          {activeCategories.map((cat) => {
            if (collapsedTopics[cat]) return null;
            const catProbs = problemsByCategory[cat] || [];
            return catProbs.map((prob) => {
              const qId = `q:${prob.id}`;
              const pos = getPos(qId);
              const isSolved = !!solvedMap[prob.id];
              const isFav = !!favoriteMap[prob.id];
              const hasNotes = !!notesMap[prob.id];
              const isRev = !!revisionMap[prob.id];
              const diff = difficultyMap[prob.id] || prob.difficulty || 'Medium';
              const platform: PlatformType = prob.platform || 'custom';
              const platMeta = PLATFORM_META[platform];
              const subs = submissionsMap[prob.id] || prob.submissions || [];

              return (
                <div
                  key={qId}
                  onMouseDown={(e) => handleMouseDownNode(e, qId)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectProblem(prob);
                  }}
                  style={{ left: pos.x, top: pos.y, width: 272 }}
                  className={`absolute data-surface p-2.5 cursor-pointer transition-colors hover:border-[var(--accent-green)] ${
                    isSolved ? 'border-[var(--accent-green)]/40' : 'border-[var(--border-subtle)]'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleSolved(prob.id);
                      }}
                      className="mt-0.5 shrink-0 text-[var(--accent-green)]"
                      title={isSolved ? 'Mark unsolved' : 'Mark solved'}
                    >
                      {isSolved ? (
                        <CheckSquare size={14} className="text-[var(--accent-green)]" />
                      ) : (
                        <Square size={14} className="text-[var(--text-muted)]" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`text-xs font-medium truncate ${
                            isSolved ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {prob.title}
                        </span>
                        <a
                          href={prob.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="text-[var(--text-muted)] hover:text-[var(--accent-green)] shrink-0"
                          title="Open problem URL"
                        >
                          <ExternalLink size={11} />
                        </a>
                      </div>

                      <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                        <span className={`px-1.5 py-0.2 text-[10px] rounded border ${platMeta.badgeClass}`}>
                          {platMeta.label}
                        </span>
                        <span className={`chip chip-${diff.toLowerCase()} text-[10px]`}>{diff}</span>
                        <span className="text-[10px] mono text-[var(--text-muted)] ml-auto">
                          {subs.length} {subs.length === 1 ? 'sub' : 'subs'}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(prob.id);
                          }}
                          className="p-0.5"
                        >
                          <Star
                            size={11}
                            className={isFav ? 'fill-[var(--accent-green)] text-[var(--accent-green)]' : 'text-[var(--text-muted)]'}
                          />
                        </button>
                        {hasNotes && <StickyNote size={11} className="text-[var(--accent-green)]" />}
                        {isRev && <Zap size={11} className="text-[#f59e0b]" />}
                      </div>
                    </div>
                  </div>
                </div>
              );
            });
          })}
        </div>
      </div>
    </div>
  );
}

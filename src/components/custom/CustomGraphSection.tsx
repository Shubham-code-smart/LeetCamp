'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  X,
  ExternalLink,
  CheckSquare,
  Square,
  Trash2,
  Edit2,
  Star,
  LogOut,
  StickyNote,
  Shuffle,
  Tag,
  ChevronDown,
  ChevronRight,
  Brain,
  Zap,
  GitBranch,
  ListTree,
  FolderPlus,
} from 'lucide-react';
import { categorizedGraphProblems, graphCategories, defaultGraphTopics } from './GraphProblemsData';
import {
  CustomGraphProblem,
  CustomTopicNode,
  PLATFORM_META,
  PlatformType,
  SubmissionRecord,
  detectPlatformFromUrl,
} from './graphUtils';
import { GraphStructureCanvas } from './GraphStructureCanvas';
import { GraphProblemModal } from './GraphProblemModal';

export function CustomGraphSection() {
  const [problems, setProblems] = useState<CustomGraphProblem[]>([]);
  const [customTopics, setCustomTopics] = useState<CustomTopicNode[]>([]);
  const [viewMode, setViewMode] = useState<'graph' | 'tree'>('graph');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newCategory, setNewCategory] = useState<string>(graphCategories[0] || 'Day 1 · Graph Basics');
  const [newPlatform, setNewPlatform] = useState<PlatformType>('leetcode');
  const [newDifficulty, setNewDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [showAddTopicModal, setShowAddTopicModal] = useState(false);
  const [topicNameInput, setTopicNameInput] = useState('');
  const [topicDayInput, setTopicDayInput] = useState('');
  const [topicParentInput, setTopicParentInput] = useState('');

  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);

  const [solvedMap, setSolvedMap] = useState<Record<string, boolean>>({});
  const [favoriteMap, setFavoriteMap] = useState<Record<string, boolean>>({});
  const [notesMap, setNotesMap] = useState<Record<string, string>>({});
  const [tagsMap, setTagsMap] = useState<Record<string, string[]>>({});
  const [difficultyMap, setDifficultyMap] = useState<Record<string, 'Easy' | 'Medium' | 'Hard'>>({});
  const [solvedOnMap, setSolvedOnMap] = useState<Record<string, string>>({});
  const [revisionMap, setRevisionMap] = useState<Record<string, boolean>>({});
  const [submissionsMap, setSubmissionsMap] = useState<Record<string, SubmissionRecord[]>>({});

  const [filterType, setFilterType] = useState<'all' | 'solved' | 'unsolved' | 'favorites' | 'notes' | 'revision' | 'withNotes'>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'oldest' | 'az' | 'za' | 'unsolvedFirst'>('recent');
  const [hideSolved, setHideSolved] = useState(false);
  const [companyFilter, setCompanyFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [companyData, setCompanyData] = useState<Record<string, string[]>>({});
  const [aiCompanies, setAiCompanies] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    Graph: true,
    'Day 1 · Terminology & Representation': true,
    'Day 2 · BFS Traversal': true,
    'Day 3 · DFS & Grid Problems': true,
    'Day 4 · Cycle Detection (BFS)': true,
  });

  const allCategories = useMemo(() => {
    const set = new Set<string>(graphCategories);
    customTopics.forEach((t) => set.add(t.name));
    problems.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [customTopics, problems]);

  const fetchCompanyDataForProblem = async (prob: CustomGraphProblem): Promise<string[]> => {
    try {
      const res = await fetch(`/api/questions/search?title=${encodeURIComponent(prob.title)}&limit=5`);
      if (res.ok) {
        const data = await res.json();
        if (data.companies && Array.isArray(data.companies) && data.companies.length > 0) {
          return data.companies.slice(0, 6).map((c: any) => (typeof c === 'string' ? c : c.company)).filter(Boolean);
        } else if (data.results && data.results[0]) {
          const detailRes = await fetch(`/api/questions/search?slug=${data.results[0].slug}`);
          if (detailRes.ok) {
            const detailData = await detailRes.json();
            if (detailData.companies && Array.isArray(detailData.companies) && detailData.companies.length > 0) {
              return detailData.companies.slice(0, 6).map((c: any) => (typeof c === 'string' ? c : c.company)).filter(Boolean);
            }
          }
        }
      }
    } catch {}
    try {
      const aiRes = await fetch('/api/ai/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: prob.title, url: prob.url }),
      });
      if (aiRes.ok) {
        const aiData = await aiRes.json();
        if (aiData.companies && Array.isArray(aiData.companies)) return aiData.companies.slice(0, 6);
      }
    } catch {}
    return [];
  };

  useEffect(() => {
    try {
      const authSession = sessionStorage.getItem('leetcamp_graph_auth');
      if (authSession === 'true') setIsAuthenticated(true);
      setAuthChecked(true);

      const seedVersion = localStorage.getItem('leetcamp_custom_graph_seed_v3');
      const savedProblems = localStorage.getItem('leetcamp_custom_graph_problems');
      if (seedVersion === 'true' && savedProblems) {
        const parsed: CustomGraphProblem[] = JSON.parse(savedProblems);
        const enriched = parsed.map((p) => {
          const seed = categorizedGraphProblems.find((s) => s.id === p.id);
          const detected = detectPlatformFromUrl(p.url);
          return {
            ...p,
            category: p.category || seed?.category || graphCategories[0] || 'Day 1 · Terminology & Representation',
            platform: p.platform || seed?.platform || detected.platform,
            difficulty: p.difficulty || seed?.difficulty || 'Medium',
          };
        });
        setProblems(enriched);
      } else {
        const defaultProblems: CustomGraphProblem[] = categorizedGraphProblems.map((p, idx) => ({
          id: p.id,
          title: p.title,
          url: p.url,
          category: p.category,
          platform: p.platform || detectPlatformFromUrl(p.url).platform,
          difficulty: p.difficulty,
          tags: p.tags,
          addedAt: Date.now() + idx,
        }));
        const initialTags: Record<string, string[]> = {};
        categorizedGraphProblems.forEach((p) => {
          if (p.tags && p.tags.length > 0) initialTags[p.id] = p.tags;
        });
        setProblems(defaultProblems);
        setCustomTopics(defaultGraphTopics);
        setTagsMap(initialTags);
        try {
          localStorage.setItem('leetcamp_custom_graph_seed_v3', 'true');
          localStorage.setItem('leetcamp_custom_graph_problems', JSON.stringify(defaultProblems));
          localStorage.setItem('leetcamp_custom_graph_topics', JSON.stringify(defaultGraphTopics));
          localStorage.setItem('leetcamp_custom_graph_tags', JSON.stringify(initialTags));
          localStorage.removeItem('leetcamp_graph_node_positions');
          localStorage.removeItem('leetcamp_custom_graph_solved');
          localStorage.removeItem('leetcamp_custom_graph_submissions');
        } catch {}
      }

      const savedTopics = localStorage.getItem('leetcamp_custom_graph_topics');
      if (seedVersion === 'true' && savedTopics) setCustomTopics(JSON.parse(savedTopics));
      const savedSolved = localStorage.getItem('leetcamp_custom_graph_solved');
      if (seedVersion === 'true' && savedSolved) setSolvedMap(JSON.parse(savedSolved));
      const savedFavorites = localStorage.getItem('leetcamp_custom_graph_favorites');
      if (savedFavorites) setFavoriteMap(JSON.parse(savedFavorites));
      const savedNotes = localStorage.getItem('leetcamp_custom_graph_notes');
      if (savedNotes) setNotesMap(JSON.parse(savedNotes));
      const savedTags = localStorage.getItem('leetcamp_custom_graph_tags');
      if (savedTags) setTagsMap(JSON.parse(savedTags));
      const savedDiff = localStorage.getItem('leetcamp_custom_graph_diff');
      if (savedDiff) setDifficultyMap(JSON.parse(savedDiff));
      const savedSolvedOn = localStorage.getItem('leetcamp_custom_graph_solvedon');
      if (savedSolvedOn) setSolvedOnMap(JSON.parse(savedSolvedOn));
      const savedRev = localStorage.getItem('leetcamp_custom_graph_revision');
      if (savedRev) setRevisionMap(JSON.parse(savedRev));
      const savedSubs = localStorage.getItem('leetcamp_custom_graph_submissions');
      if (savedSubs) setSubmissionsMap(JSON.parse(savedSubs));
    } catch {}
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      if (!isAuthenticated || problems.length === 0) return;
      const updates: Record<string, string[]> = {};
      for (const prob of problems) {
        if (companyData[prob.id] && companyData[prob.id].length > 0) continue;
        const comps = await fetchCompanyDataForProblem(prob);
        if (comps.length > 0) updates[prob.id] = comps;
      }
      if (Object.keys(updates).length > 0) setCompanyData((prev) => ({ ...prev, ...updates }));
    };
    fetchAll();
  }, [problems, isAuthenticated]);

  const saveProblems = (newProblems: CustomGraphProblem[]) => {
    setProblems(newProblems);
    try {
      localStorage.setItem('leetcamp_custom_graph_problems', JSON.stringify(newProblems));
    } catch {}
  };
  const saveTopics = (next: CustomTopicNode[]) => {
    setCustomTopics(next);
    try {
      localStorage.setItem('leetcamp_custom_graph_topics', JSON.stringify(next));
    } catch {}
  };
  const saveSolved = (newSolved: Record<string, boolean>) => {
    setSolvedMap(newSolved);
    try {
      localStorage.setItem('leetcamp_custom_graph_solved', JSON.stringify(newSolved));
    } catch {}
  };
  const saveFavorites = (newFavorites: Record<string, boolean>) => {
    setFavoriteMap(newFavorites);
    try {
      localStorage.setItem('leetcamp_custom_graph_favorites', JSON.stringify(newFavorites));
    } catch {}
  };
  const saveNotes = (newNotes: Record<string, string>) => {
    setNotesMap(newNotes);
    try {
      localStorage.setItem('leetcamp_custom_graph_notes', JSON.stringify(newNotes));
    } catch {}
  };
  const saveTags = (newTags: Record<string, string[]>) => {
    setTagsMap(newTags);
    try {
      localStorage.setItem('leetcamp_custom_graph_tags', JSON.stringify(newTags));
    } catch {}
  };
  const saveDifficulty = (newDiff: Record<string, 'Easy' | 'Medium' | 'Hard'>) => {
    setDifficultyMap(newDiff);
    try {
      localStorage.setItem('leetcamp_custom_graph_diff', JSON.stringify(newDiff));
    } catch {}
  };
  const saveSolvedOn = (newSolvedOn: Record<string, string>) => {
    setSolvedOnMap(newSolvedOn);
    try {
      localStorage.setItem('leetcamp_custom_graph_solvedon', JSON.stringify(newSolvedOn));
    } catch {}
  };
  const saveRevision = (newRev: Record<string, boolean>) => {
    setRevisionMap(newRev);
    try {
      localStorage.setItem('leetcamp_custom_graph_revision', JSON.stringify(newRev));
    } catch {}
  };
  const saveSubmissions = (next: Record<string, SubmissionRecord[]>) => {
    setSubmissionsMap(next);
    try {
      localStorage.setItem('leetcamp_custom_graph_submissions', JSON.stringify(next));
    } catch {}
  };

  const handleLogout = async () => {
    setIsAuthed(false);
    setProblems([]);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {}
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginLoading(true);
    setAuthErr('');
    try {
      const r = await fetch('/api/auth/guest-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (r.ok) {
        setIsAuthed(true);
        const savedProblems = localStorage.getItem('leetcamp_custom_graph_problems');
        if (savedProblems) {
          setProblems(JSON.parse(savedProblems));
        } else {
          const defaultProblems: CustomGraphProblem[] = categorizedGraphProblems.map((p, idx) => ({
            id: p.id,
            title: p.title,
            url: p.url,
            category: p.category,
            platform: detectPlatformFromUrl(p.url).platform,
            difficulty: p.difficulty,
            addedAt: Date.now() + idx,
          }));
          setProblems(defaultProblems);
        }
      } else {
        const j = await r.json();
        setAuthErr(j.error || 'Failed');
      }
    } catch (err: any) {
      setAuthErr(err.message);
    } finally {
      setLoginLoading(false);
    }
  };

  const toggleFavorite = (id: string) => saveFavorites({ ...favoriteMap, [id]: !favoriteMap[id] });
  const toggleRevision = (id: string) => saveRevision({ ...revisionMap, [id]: !revisionMap[id] });
  const setDifficulty = (id: string, diff: 'Easy' | 'Medium' | 'Hard') => saveDifficulty({ ...difficultyMap, [id]: diff });

  const changeCategory = (id: string, category: string) => {
    saveProblems(problems.map((p) => (p.id === id ? { ...p, category } : p)));
  };

  const addTag = (id: string, tag: string) => {
    const current = tagsMap[id] || [];
    if (!current.includes(tag)) {
      saveTags({ ...tagsMap, [id]: [...current, tag] });
    }
  };
  const removeTag = (id: string, tag: string) => {
    const current = tagsMap[id] || [];
    saveTags({ ...tagsMap, [id]: current.filter((t) => t !== tag) });
  };

  const addSubmission = (id: string, sub: Omit<SubmissionRecord, 'id' | 'submittedAt'>) => {
    const newRecord: SubmissionRecord = {
      ...sub,
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      submittedAt: new Date().toISOString().split('T')[0],
    };
    const existing = submissionsMap[id] || [];
    saveSubmissions({ ...submissionsMap, [id]: [newRecord, ...existing] });

    if (sub.status === 'Solved' && !solvedMap[id]) {
      saveSolved({ ...solvedMap, [id]: true });
      saveSolvedOn({ ...solvedOnMap, [id]: newRecord.submittedAt });
    } else if (sub.status === 'Revisit') {
      saveRevision({ ...revisionMap, [id]: true });
    }
  };

  const deleteSubmission = (id: string, subId: string) => {
    const existing = submissionsMap[id] || [];
    saveSubmissions({ ...submissionsMap, [id]: existing.filter((s) => s.id !== subId) });
  };

  const randomUnsolved = () => {
    const unsolved = problems.filter((p) => !solvedMap[p.id]);
    if (unsolved.length === 0) {
      alert('All solved!');
      return;
    }
    const random = unsolved[Math.floor(Math.random() * unsolved.length)];
    window.open(random.url, '_blank');
  };

  const exportData = () => {
    const data = {
      problems,
      customTopics,
      solvedMap,
      favoriteMap,
      notesMap,
      tagsMap,
      difficultyMap,
      solvedOnMap,
      revisionMap,
      submissionsMap,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'my-graph-data.json';
    a.click();
  };

  const suggestCompaniesAI = async () => {
    if (!newTitle.trim()) {
      alert('Enter title first');
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch('/api/ai/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, url: newUrl }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.companies) setAiCompanies(data.companies.slice(0, 6));
      }
    } catch {} finally {
      setAiLoading(false);
    }
  };

  const syncCompanies = async () => {
    setSyncing(true);
    const updated = { ...companyData };
    for (const prob of problems) {
      const comps = await fetchCompanyDataForProblem(prob);
      if (comps.length > 0) updated[prob.id] = comps;
    }
    setCompanyData(updated);
    setSyncing(false);
  };

  const handleUrlChange = (val: string) => {
    setNewUrl(val);
    const { platform, suggestedTitle } = detectPlatformFromUrl(val);
    setNewPlatform(platform);
    if (!newTitle.trim() && suggestedTitle) {
      setNewTitle(suggestedTitle);
    }
  };

  const handleAddOrUpdate = async () => {
    if (!newTitle.trim() || !newUrl.trim()) {
      alert('Provide title and URL');
      return;
    }

    const chosenCategory = newCategory.trim() || graphCategories[0] || 'Day 1 · Terminology & Representation';

    if (editingId) {
      const updated = problems.map((p) =>
        p.id === editingId
          ? {
              ...p,
              title: newTitle.trim(),
              url: newUrl.trim(),
              category: chosenCategory,
              platform: newPlatform,
              difficulty: newDifficulty,
            }
          : p
      );
      saveProblems(updated);
      saveDifficulty({ ...difficultyMap, [editingId]: newDifficulty });
      if (aiCompanies.length > 0) setCompanyData((prev) => ({ ...prev, [editingId]: aiCompanies }));
      setEditingId(null);
    } else {
      const newProblem: CustomGraphProblem = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        title: newTitle.trim(),
        url: newUrl.trim(),
        category: chosenCategory,
        platform: newPlatform,
        difficulty: newDifficulty,
        addedAt: Date.now(),
      };
      saveProblems([...problems, newProblem]);
      saveDifficulty({ ...difficultyMap, [newProblem.id]: newDifficulty });
      setExpandedNodes((prev) => ({ ...prev, [chosenCategory]: true }));
      if (aiCompanies.length > 0) setCompanyData((prev) => ({ ...prev, [newProblem.id]: aiCompanies }));
      else {
        fetchCompanyDataForProblem(newProblem).then((comps) => {
          if (comps.length > 0) setCompanyData((prev) => ({ ...prev, [newProblem.id]: comps }));
        });
      }
    }

    setNewTitle('');
    setNewUrl('');
    setAiCompanies([]);
    setShowAddForm(false);
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    const name = topicNameInput.trim();
    if (!name) return;
    if (allCategories.includes(name)) {
      alert('Topic already exists');
      return;
    }
    const newTopic: CustomTopicNode = {
      id: `topic-${Date.now()}`,
      name,
      dayLabel: topicDayInput.trim() || undefined,
      parentTopic: topicParentInput || undefined,
    };
    saveTopics([...customTopics, newTopic]);
    setExpandedNodes((prev) => ({ ...prev, [name]: true }));
    setNewCategory(name);
    setTopicNameInput('');
    setTopicDayInput('');
    setTopicParentInput('');
    setShowAddTopicModal(false);
  };

  const handleEdit = (problem: CustomGraphProblem) => {
    setNewTitle(problem.title);
    setNewUrl(problem.url);
    setNewCategory(problem.category || 'Graph Basics');
    setNewPlatform(problem.platform || detectPlatformFromUrl(problem.url).platform);
    setNewDifficulty(difficultyMap[problem.id] || problem.difficulty || 'Medium');
    setEditingId(problem.id);
    setAiCompanies(companyData[problem.id] || []);
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete?')) {
      saveProblems(problems.filter((p) => p.id !== id));
      const s = { ...solvedMap };
      delete s[id];
      saveSolved(s);
      const f = { ...favoriteMap };
      delete f[id];
      saveFavorites(f);
      const n = { ...notesMap };
      delete n[id];
      saveNotes(n);
      const t = { ...tagsMap };
      delete t[id];
      saveTags(t);
      const d = { ...difficultyMap };
      delete d[id];
      saveDifficulty(d);
      const so = { ...solvedOnMap };
      delete so[id];
      saveSolvedOn(so);
      const r = { ...revisionMap };
      delete r[id];
      saveRevision(r);
      const sub = { ...submissionsMap };
      delete sub[id];
      saveSubmissions(sub);
    }
  };

  const toggleSolved = (id: string) => {
    const currentlySolved = !!solvedMap[id];
    const n = { ...solvedMap, [id]: !currentlySolved };
    saveSolved(n);
    if (!currentlySolved) {
      saveSolvedOn({ ...solvedOnMap, [id]: new Date().toISOString().split('T')[0] });
    } else {
      const sOn = { ...solvedOnMap };
      delete sOn[id];
      saveSolvedOn(sOn);
    }
  };

  const cancelForm = () => {
    setShowAddForm(false);
    setEditingId(null);
    setNewTitle('');
    setNewUrl('');
    setAiCompanies([]);
  };

  const solvedCount = problems.filter((p) => solvedMap[p.id]).length;
  let filteredProblems = searchQuery.trim()
    ? problems.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (p.category || '').toLowerCase().includes(searchQuery.toLowerCase())
      )
    : problems;
  if (hideSolved) filteredProblems = filteredProblems.filter((p) => !solvedMap[p.id]);
  if (platformFilter !== 'all') filteredProblems = filteredProblems.filter((p) => (p.platform || 'custom') === platformFilter);
  if (companyFilter !== 'all') filteredProblems = filteredProblems.filter((p) => (companyData[p.id] || []).includes(companyFilter));
  if (filterType === 'solved') filteredProblems = filteredProblems.filter((p) => solvedMap[p.id]);
  else if (filterType === 'unsolved') filteredProblems = filteredProblems.filter((p) => !solvedMap[p.id]);
  else if (filterType === 'favorites') filteredProblems = filteredProblems.filter((p) => favoriteMap[p.id]);
  else if (filterType === 'notes' || filterType === 'withNotes') filteredProblems = filteredProblems.filter((p) => notesMap[p.id]);
  else if (filterType === 'revision') filteredProblems = filteredProblems.filter((p) => revisionMap[p.id]);

  filteredProblems = [...filteredProblems].sort((a, b) => {
    if (sortBy === 'oldest') return a.addedAt - b.addedAt;
    if (sortBy === 'az') return a.title.localeCompare(b.title);
    if (sortBy === 'za') return b.title.localeCompare(a.title);
    if (sortBy === 'unsolvedFirst') {
      const as = solvedMap[a.id] ? 1 : 0;
      const bs = solvedMap[b.id] ? 1 : 0;
      if (as !== bs) return as - bs;
      return b.addedAt - a.addedAt;
    }
    return b.addedAt - a.addedAt;
  });

  const displayProblems = filteredProblems;
  const selectedProblem = selectedProblemId ? problems.find((p) => p.id === selectedProblemId) || null : null;

  if (!authChecked) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin w-6 h-6 border-2 border-[var(--accent-green)] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!isAuthed) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="data-surface p-8 max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-xl font-bold text-[var(--text-primary)]">My Graph Access</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Enter email and password to access. New users are created instantly.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              required
              className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              required
              className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
            />
            {authErr && <p className="text-xs text-[var(--diff-hard)]">{authErr}</p>}
            <button type="submit" disabled={loginLoading} className="btn-primary py-2 px-4 text-sm w-full">
              {loginLoading ? 'Signing in...' : 'Continue'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 w-full max-w-[1920px] mx-auto px-3 sm:px-5">
      {/* Header Surface — matches My DP Section */}
      <div className="data-surface p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              My Custom Graph Problems
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Personalized Graph algorithms & bootcamp roadmap with custom topics, multi-platform problems & submissions
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <button onClick={randomUnsolved} className="btn-primary py-2 px-3.5 text-sm flex items-center gap-2">
              <Shuffle size={14} />
              <span>Random Unsolved</span>
            </button>
            <button onClick={exportData} className="py-2 px-3.5 text-sm border border-[var(--border-subtle)] rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              Export JSON
            </button>
            <button onClick={syncCompanies} disabled={syncing} className="btn-primary py-2 px-3.5 text-sm">
              {syncing ? 'Syncing...' : 'Sync Companies'}
            </button>
            <div className="flex items-center gap-2 bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] px-3.5 py-2 rounded">
              <CheckSquare size={16} className="text-[var(--accent-green)]" />
              <div className="text-xs">
                <span className="text-[var(--text-muted)]">Progress: </span>
                <strong className="text-[var(--text-primary)] mono font-bold">{solvedCount}</strong>
                <span className="text-[var(--text-muted)] mono">/{problems.length}</span>
              </div>
            </div>
            <button onClick={handleLogout} className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)]" title="Logout">
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Filters, View Toggle & Search */}
        <div className="flex gap-3 pt-4 border-t border-[var(--border-subtle)] flex-wrap items-center justify-between">
          <div className="flex gap-2 flex-wrap items-center">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] rounded p-0.5">
              <button
                onClick={() => setViewMode('graph')}
                className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-colors ${
                  viewMode === 'graph'
                    ? 'bg-[var(--accent-green-dim)] text-[var(--accent-green)] font-medium'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <GitBranch size={13} />
                <span>Graph View</span>
              </button>
              <button
                onClick={() => setViewMode('tree')}
                className={`px-2.5 py-1 rounded text-xs flex items-center gap-1.5 transition-colors ${
                  viewMode === 'tree'
                    ? 'bg-[var(--accent-green-dim)] text-[var(--accent-green)] font-medium'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <ListTree size={13} />
                <span>Tree View</span>
              </button>
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-1.5 rounded text-xs bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
            >
              <option value="all">All</option>
              <option value="solved">Solved</option>
              <option value="unsolved">Unsolved</option>
              <option value="favorites">Favorites</option>
              <option value="revision">Revision</option>
              <option value="withNotes">With Notes</option>
            </select>

            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="px-3 py-1.5 rounded text-xs bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
            >
              <option value="all">All Platforms</option>
              <option value="leetcode">LeetCode</option>
              <option value="gfg">GFG</option>
              <option value="atcoder">AtCoder</option>
              <option value="cses">CSES</option>
              <option value="codeforces">Codeforces</option>
              <option value="codestudio">CodeStudio</option>
              <option value="hackerrank">HackerRank</option>
              <option value="custom">Custom</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1.5 rounded text-xs bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
            >
              <option value="recent">Recently Added</option>
              <option value="oldest">Oldest</option>
              <option value="az">A-Z</option>
              <option value="za">Z-A</option>
              <option value="unsolvedFirst">Unsolved First</option>
            </select>

            <label className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input type="checkbox" checked={hideSolved} onChange={(e) => setHideSolved(e.target.checked)} />
              <span>Hide Solved</span>
            </label>
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search problems or topics..."
            className="w-full sm:w-[300px] bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] pl-3 pr-3 py-2 rounded text-sm outline-none"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          onClick={() => {
            setShowAddForm(true);
            setAiCompanies([]);
          }}
          className="btn-primary py-2 px-4 text-sm flex items-center gap-2"
        >
          <Plus size={16} />
          <span>Add New Problem</span>
        </button>
        <button
          onClick={() => setShowAddTopicModal(true)}
          className="py-2 px-4 text-sm border border-[var(--border-strong)] rounded text-[var(--text-primary)] hover:border-[var(--accent-green)] flex items-center gap-2 bg-[var(--bg-surface)]"
        >
          <FolderPlus size={15} className="text-[var(--accent-green)]" />
          <span>Add Topic / Day</span>
        </button>
      </div>

      {/* Add / Edit Problem Centered Modal */}
      {showAddForm && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4"
          onClick={cancelForm}
        >
          <div
            className="data-surface p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text-primary)]">
              {editingId ? 'Edit Problem' : 'Add New Problem'}
            </h2>
            <button onClick={cancelForm} className="text-[var(--text-muted)] hover:text-[var(--text-primary)]">
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="label-caps block mb-1.5">Problem URL (auto-detects platform & title)</label>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://leetcode.com/problems/number-of-islands/"
                className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="label-caps block mb-1.5">Problem Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Number of Islands"
                className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
              />
            </div>

            <div>
              <label className="label-caps block mb-1.5">Topic / Bootcamp Day</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
              >
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="label-caps block mb-1.5">Platform</label>
                <select
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value as PlatformType)}
                  className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
                >
                  <option value="leetcode">LeetCode</option>
                  <option value="gfg">GFG</option>
                  <option value="atcoder">AtCoder</option>
                  <option value="cses">CSES</option>
                  <option value="codeforces">Codeforces</option>
                  <option value="codestudio">CodeStudio</option>
                  <option value="hackerrank">HackerRank</option>
                  <option value="custom">Custom</option>
                </select>
              </div>
              <div>
                <label className="label-caps block mb-1.5">Difficulty</label>
                <select
                  value={newDifficulty}
                  onChange={(e) => setNewDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard')}
                  className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="label-caps">Companies</label>
              <button
                onClick={suggestCompaniesAI}
                disabled={aiLoading || !newTitle.trim()}
                className="text-xs text-[var(--accent-green)] hover:underline disabled:opacity-50 flex items-center gap-1"
              >
                <Brain size={12} />
                <span>{aiLoading ? 'Suggesting...' : 'Suggest with AI'}</span>
              </button>
            </div>
            {aiCompanies.length > 0 && (
              <div className="flex flex-wrap gap-1 p-2 bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] rounded">
                {aiCompanies.map((comp, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 text-[11px] bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded flex items-center gap-1"
                  >
                    {comp}
                    <button onClick={() => setAiCompanies(aiCompanies.filter((_, idx) => idx !== i))}>
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              onClick={cancelForm}
              className="py-2 px-4 text-sm text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded"
            >
              Cancel
            </button>
            <button onClick={handleAddOrUpdate} className="btn-primary py-2 px-4 text-sm">
              {editingId ? 'Update' : 'Add'}
            </button>
          </div>
          </div>
        </div>
      )}

      {/* Main Content: Graph View or Tree View */}
      {displayProblems.length === 0 && customTopics.length === 0 ? (
        <div className="data-surface p-12 text-center text-xs text-[var(--text-muted)]">
          <p>No problems match your filters.</p>
        </div>
      ) : viewMode === 'graph' ? (
        <GraphStructureCanvas
          problems={displayProblems}
          categories={allCategories}
          customTopics={customTopics}
          solvedMap={solvedMap}
          favoriteMap={favoriteMap}
          notesMap={notesMap}
          difficultyMap={difficultyMap}
          revisionMap={revisionMap}
          submissionsMap={submissionsMap}
          onSelectProblem={(p) => setSelectedProblemId(p.id)}
          onToggleSolved={toggleSolved}
          onToggleFavorite={toggleFavorite}
          onAddProblemInTopic={(topicName) => {
            setNewCategory(topicName);
            setShowAddForm(true);
          }}
          onAddTopic={() => setShowAddTopicModal(true)}
        />
      ) : (
        <div className="data-surface p-4 space-y-1">
          {(() => {
            const problemsByCat = displayProblems.reduce((acc, prob) => {
              const cat = prob.category || 'Graph Basics';
              if (!acc[cat]) acc[cat] = [];
              acc[cat].push(prob);
              return acc;
            }, {} as Record<string, typeof displayProblems>);

            const customNames = new Set(customTopics.map((t) => t.name));
            const tree = [
              {
                id: 'Graph',
                label: 'Graph Algorithms',
                children: allCategories
                  .map((catName) => ({
                    id: catName,
                    label: catName,
                    children: (problemsByCat[catName] || []).map((p) => ({
                      id: p.id,
                      label: p.title,
                      type: 'problem',
                      problem: p,
                    })),
                  }))
                  .filter((c) => c.children.length > 0 || customNames.has(c.id)),
              },
            ];

            const renderNode = (node: any, depth: number = 0) => {
              const isExpanded = expandedNodes[node.id] !== false;
              const hasChildren = node.children && node.children.length > 0;
              const isProblem = node.type === 'problem';
              const prob: CustomGraphProblem | undefined = node.problem;
              const isSolved = !!solvedMap[node.id];
              const isFav = !!favoriteMap[node.id];
              const hasNotes = !!notesMap[node.id];
              const isRev = !!revisionMap[node.id];
              const comps = companyData[node.id] || [];
              const diff = difficultyMap[node.id] || prob?.difficulty;
              const subs = submissionsMap[node.id] || [];
              const platMeta = prob?.platform ? PLATFORM_META[prob.platform] : null;

              return (
                <div key={node.id} className="select-none">
                  <div
                    className={`flex items-center gap-1.5 py-1.5 hover:bg-[var(--bg-hover)] rounded cursor-pointer ${
                      isProblem ? 'group' : ''
                    }`}
                    style={{ paddingLeft: `${depth * 16 + 8}px` }}
                    onClick={() =>
                      hasChildren &&
                      setExpandedNodes((prev) => ({
                        ...prev,
                        [node.id]: prev[node.id] === undefined ? false : !prev[node.id],
                      }))
                    }
                  >
                    {hasChildren ? (
                      isExpanded ? (
                        <ChevronDown size={12} className="text-[var(--text-muted)]" />
                      ) : (
                        <ChevronRight size={12} className="text-[var(--text-muted)]" />
                      )
                    ) : (
                      <span className="w-3" />
                    )}

                    {isProblem && prob ? (
                      <div
                        className="flex items-center gap-1.5 flex-1 min-w-0 pr-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedProblemId(prob.id);
                        }}
                      >
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleSolved(prob.id);
                          }}
                          className="shrink-0"
                        >
                          {isSolved ? (
                            <CheckSquare size={13} className="text-[var(--accent-green)]" />
                          ) : (
                            <Square size={13} className="text-[var(--text-muted)]" />
                          )}
                        </button>
                        <a
                          href={prob.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`text-xs hover:text-[var(--accent-green)] transition-colors flex items-center gap-1.5 flex-1 min-w-0 ${
                            isSolved ? 'line-through text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
                          }`}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="truncate">{node.label}</span>
                          <ExternalLink size={10} className="flex-shrink-0 opacity-60" />
                        </a>

                        {platMeta && (
                          <span className={`px-1.5 py-0.2 text-[10px] rounded border ${platMeta.badgeClass}`}>
                            {platMeta.label}
                          </span>
                        )}

                        {comps.length > 0 && (
                          <div className="hidden md:flex flex-wrap gap-1 ml-1">
                            {comps.slice(0, 2).map((comp, ci) => (
                              <span
                                key={ci}
                                className="px-1.5 py-0.5 text-[10px] rounded bg-[var(--bg-surface-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                              >
                                {comp}
                              </span>
                            ))}
                          </div>
                        )}

                        {diff && <span className={`chip chip-${diff.toLowerCase()} text-[10px]`}>{diff}</span>}
                        {subs.length > 0 && (
                          <span className="text-[10px] mono text-[var(--text-muted)]">{subs.length} subs</span>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(node.id);
                          }}
                          className="p-0.5"
                        >
                          <Star
                            size={12}
                            className={isFav ? 'fill-[var(--accent-green)] text-[var(--accent-green)]' : 'text-[var(--text-muted)]'}
                          />
                        </button>
                        {hasNotes && <StickyNote size={12} className="text-[var(--accent-green)]" />}
                        {isRev && <Zap size={12} className="text-[#f59e0b]" />}

                        <div className="flex items-center gap-1 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(prob);
                            }}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          >
                            <Edit2 size={12} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(node.id);
                            }}
                            className="p-1 text-[var(--text-muted)] hover:text-[var(--diff-hard)]"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <span className={`text-xs ${depth === 0 ? 'font-semibold text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}`}>
                        {node.label}
                      </span>
                    )}

                    {hasChildren && node.type !== 'problem' && (
                      <span className="text-[9px] text-[var(--text-muted)] ml-auto pr-2">({node.children.length})</span>
                    )}
                  </div>
                  {hasChildren && isExpanded && (
                    <div>{node.children.map((child: any) => renderNode(child, depth + 1))}</div>
                  )}
                </div>
              );
            };

            return tree.map((node) => renderNode(node, 0));
          })()}
        </div>
      )}

      {/* Add Topic / Bootcamp Day Modal */}
      {showAddTopicModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowAddTopicModal(false)}>
          <form
            onSubmit={handleCreateTopic}
            onClick={(e) => e.stopPropagation()}
            className="data-surface p-6 max-w-md w-full space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">Add Topic / Bootcamp Day</h2>
              <button type="button" onClick={() => setShowAddTopicModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="label-caps block mb-1.5">Topic Name</label>
                <input
                  type="text"
                  required
                  value={topicNameInput}
                  onChange={(e) => setTopicNameInput(e.target.value)}
                  placeholder="e.g. Day 4: Dijkstra & Bellman-Ford"
                  className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] focus:border-[var(--accent-green)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
                />
              </div>
              <div>
                <label className="label-caps block mb-1.5">Day / Subtitle (optional)</label>
                <input
                  type="text"
                  value={topicDayInput}
                  onChange={(e) => setTopicDayInput(e.target.value)}
                  placeholder="e.g. Bootcamp Day 4 • 2026-12-18"
                  className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
                />
              </div>
              <div>
                <label className="label-caps block mb-1.5">Connect Under Parent Topic (optional)</label>
                <select
                  value={topicParentInput}
                  onChange={(e) => setTopicParentInput(e.target.value)}
                  className="w-full bg-[var(--bg-surface-raised)] border border-[var(--border-strong)] text-[var(--text-primary)] px-3 py-2 rounded text-sm outline-none"
                >
                  <option value="">Graph Algorithms (Root)</option>
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddTopicModal(false)}
                className="py-2 px-4 text-sm text-[var(--text-secondary)] border border-[var(--border-subtle)] rounded"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary py-2 px-4 text-sm">
                Create Topic
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Problem & Submissions Inspector Modal */}
      <GraphProblemModal
        problem={selectedProblem}
        categories={allCategories}
        isSolved={selectedProblem ? !!solvedMap[selectedProblem.id] : false}
        isFavorite={selectedProblem ? !!favoriteMap[selectedProblem.id] : false}
        isRevision={selectedProblem ? !!revisionMap[selectedProblem.id] : false}
        difficulty={selectedProblem ? difficultyMap[selectedProblem.id] || selectedProblem.difficulty : undefined}
        notes={selectedProblem ? notesMap[selectedProblem.id] || '' : ''}
        tags={selectedProblem ? tagsMap[selectedProblem.id] || [] : []}
        companies={selectedProblem ? companyData[selectedProblem.id] || [] : []}
        submissions={selectedProblem ? submissionsMap[selectedProblem.id] || [] : []}
        onClose={() => setSelectedProblemId(null)}
        onToggleSolved={toggleSolved}
        onToggleFavorite={toggleFavorite}
        onToggleRevision={toggleRevision}
        onChangeDifficulty={setDifficulty}
        onChangeCategory={changeCategory}
        onSaveNotes={(id, text) => saveNotes({ ...notesMap, [id]: text })}
        onAddTag={addTag}
        onRemoveTag={removeTag}
        onAddSubmission={addSubmission}
        onDeleteSubmission={deleteSubmission}
        onEditProblem={handleEdit}
        onDeleteProblem={handleDelete}
      />
    </div>
  );
}

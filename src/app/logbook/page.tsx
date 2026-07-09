'use client';
import { useState } from 'react';
import Header from "@/components/layout/Header";
import { useStore } from "@/lib/store";
import type { LogEntry, ChronicleEntry } from "@/types";
import { Card, Button } from "@/components/ui";
import { BookOpen, Search, Plus, Calendar, Save, Trash2, FileText, Scroll, Award, Trophy, Shield, Anchor, Flame, Ship, Coins } from 'lucide-react';

const selectCls = 'bg-background border border-border-strong rounded-xl px-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all';
const inputCls = 'w-full bg-background border border-border-strong rounded-xl px-4 py-2.5 text-foreground text-sm placeholder:text-foreground-muted focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all';

export default function LogbookPage() {
  const { player, logEntries, addLogEntry, updateLogEntry, deleteLogEntry } = useStore();
  const [activeTab, setActiveTab] = useState<'chronicle' | 'halloffame' | 'logbook'>('chronicle');
  
  // Logbook Index states
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | LogEntry['type']>('all');

  // Chronicle Search state
  const [chronicleQuery, setChronicleQuery] = useState('');
  const [chronicleFilter, setChronicleFilter] = useState<string>('all');

  // Editor State
  const [editorTitle, setEditorTitle] = useState('');
  const [editorContent, setEditorContent] = useState('');
  const [editorType, setEditorType] = useState<LogEntry['type']>('daily');

  const selectedEntry = logEntries.find(e => e.id === selectedId);

  const handleSelect = (entry: LogEntry) => {
    setSelectedId(entry.id);
    setEditorTitle(entry.title);
    setEditorContent(entry.content);
    setEditorType(entry.type);
  };

  const handleCreate = () => {
    const newEntry = {
      title: 'New Log Entry',
      content: '',
      type: 'daily' as const,
      date: new Date().toISOString(),
    };
    addLogEntry(newEntry);
  };

  const handleSave = () => {
    if (!selectedId) return;
    updateLogEntry(selectedId, {
      title: editorTitle.trim() || 'Untitled Log',
      content: editorContent,
      type: editorType,
    });
  };

  const handleDelete = () => {
    if (!selectedId) return;
    deleteLogEntry(selectedId);
    setSelectedId(null);
    setEditorTitle('');
    setEditorContent('');
  };

  const filteredEntries = logEntries.filter(entry => {
    const matchSearch = entry.title.toLowerCase().includes(searchQuery.toLowerCase()) || entry.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchType = typeFilter === 'all' || entry.type === typeFilter;
    return matchSearch && matchType;
  });

  // Chronicle filtering
  const filteredChronicle = (player.chronicle || []).filter(entry => {
    const matchSearch = entry.title.toLowerCase().includes(chronicleQuery.toLowerCase()) || entry.description.toLowerCase().includes(chronicleQuery.toLowerCase());
    const matchFilter = chronicleFilter === 'all' || entry.type === chronicleFilter;
    return matchSearch && matchFilter;
  });

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Find strongest Haki discipline
  const strongestHaki = (player.haki || []).reduce((max, h) => h.level > max.level ? h : max, player.haki?.[0] || { name: 'Observation', level: 1 });

  return (
    <div className="flex-1 flex flex-col min-h-full bg-transparent relative page-enter">
      <Header />

      <div className="px-6 md:px-8 pb-16 flex-1 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          
          {/* Header tab navigation controls */}
          <div className="flex items-center justify-between border-b border-border pb-4 gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-background border border-border-strong text-primary">
                <Scroll className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">Captain's Chronicle & Log</h2>
                <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Captain's Legacy & Hall of Fame Museum</p>
              </div>
            </div>

            <div className="flex bg-background/50 border border-border p-1 rounded-xl">
              <button
                onClick={() => setActiveTab('chronicle')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === 'chronicle' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                <Scroll className="w-3.5 h-3.5" /> Chronicle
              </button>
              <button
                onClick={() => setActiveTab('halloffame')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === 'halloffame' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                <Trophy className="w-3.5 h-3.5" /> Hall of Fame
              </button>
              <button
                onClick={() => setActiveTab('logbook')}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${
                  activeTab === 'logbook' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Logbook Notes
              </button>
            </div>
          </div>

          {/* ─── TAB 1: CAPTAIN CHRONICLE ─── */}
          {activeTab === 'chronicle' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Filters left */}
              <Card variant="primary" padding="lg" className="lg:col-span-4 space-y-4">
                <h3 className="text-xs font-black tracking-wider uppercase text-foreground-muted">Chronicle filters</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground-muted" />
                  <input
                    type="text"
                    placeholder="Search milestones..."
                    className="w-full bg-background border border-border-strong rounded-xl pl-9 pr-3 py-2 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary/20"
                    value={chronicleQuery}
                    onChange={e => setChronicleQuery(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  {[
                    { type: 'all', label: 'All milestones' },
                    { type: 'level_up', label: '⚓ Level ups' },
                    { type: 'island_unlock', label: '🏝 Island discoveries' },
                    { type: 'boss_victory', label: '⚔ Boss victories' },
                    { type: 'saga_complete', label: '⛵ Saga completions' },
                    { type: 'reward_unlock', label: '🎁 Reward unlocks' },
                  ].map(item => (
                    <button
                      key={item.type}
                      onClick={() => setChronicleFilter(item.type)}
                      className={`text-left px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                        chronicleFilter === item.type ? 'bg-primary/10 text-primary border border-primary/15' : 'text-foreground-muted hover:text-foreground hover:bg-white/[0.02]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </Card>

              {/* Log Timeline right */}
              <Card variant="primary" padding="xl" className="lg:col-span-8 space-y-6 max-h-[70vh] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-primary/10">
                <div className="flex items-center gap-2 mb-4 border-b border-border pb-3">
                  <Scroll className="w-4 h-4 text-primary" />
                  <h3 className="text-xs font-black tracking-wider uppercase text-foreground">Permanent Voyage Records</h3>
                </div>

                <div className="relative border-l-2 border-border pl-6 space-y-6">
                  {filteredChronicle.map((entry) => (
                    <div key={entry.id} className="relative group">
                      {/* Timeline dot */}
                      <div className="absolute -left-[31px] top-1 w-3.5 h-3.5 rounded-full bg-background border-2 border-primary group-hover:bg-primary transition-colors" />
                      
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <h4 className="text-sm font-extrabold text-foreground">{entry.title}</h4>
                          <span className="text-[8px] font-mono text-foreground-muted">{formatDate(entry.timestamp)}</span>
                        </div>
                        <p className="text-xs text-foreground-muted leading-relaxed">{entry.description}</p>
                        <span className="inline-flex text-[7px] font-mono tracking-wider uppercase bg-background border border-border-strong px-2 py-0.5 rounded mt-1.5 text-foreground-secondary">
                          {entry.type.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                  ))}

                  {filteredChronicle.length === 0 && (
                    <div className="text-center py-16 text-foreground-muted text-xs">
                      No milestones recorded in the Captain's Chronicle.
                    </div>
                  )}
                </div>
              </Card>
            </div>
          )}

          {/* ─── TAB 2: HALL OF FAME ─── */}
          {activeTab === 'halloffame' && (
            <Card variant="primary" padding="xl" className="space-y-6">
              <div className="border-b border-border pb-4 text-center">
                <Trophy className="w-10 h-10 text-primary mx-auto mb-2" />
                <h3 className="text-lg font-black tracking-tight text-foreground uppercase">Museum of the Player's Journey</h3>
                <p className="text-[10px] text-foreground-muted uppercase tracking-widest mt-0.5">High watermarks & greatest accomplishments</p>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {[
                  {
                    title: 'Highest Level reached',
                    value: `Level ${player.level}`,
                    desc: 'Captain combat progression level',
                    icon: <Award className="w-5 h-5 text-primary" />
                  },
                  {
                    title: 'Highest bounty score',
                    value: `B$ ${formatNumber(player.bounty)}`,
                    desc: 'Evaluated lifetime pirate notoriety',
                    icon: <Coins className="w-5 h-5 text-primary" />
                  },
                  {
                    title: 'Longest sailing streak',
                    value: `${player.stats?.longestStreak || player.streak || 0} Days`,
                    desc: 'Longest continuous logbook record',
                    icon: <Flame className="w-5 h-5 text-primary" />
                  },
                  {
                    title: 'Strongest Haki focus',
                    value: `${strongestHaki.name} Haki`,
                    desc: `Discipline Level ${strongestHaki.level}`,
                    icon: <Shield className="w-5 h-5 text-primary" />
                  },
                  {
                    title: 'Active Command Ship',
                    value: player.activeShip || 'Going Merry',
                    desc: 'Prestige fleet flagship deployed',
                    icon: <Ship className="w-5 h-5 text-primary" />
                  },
                  {
                    title: 'Active Crew Rank',
                    value: player.crewRank || 'Super Rookie',
                    desc: 'Current hierarchy status on the seas',
                    icon: <Anchor className="w-5 h-5 text-primary" />
                  }
                ].map(record => (
                  <div key={record.title} className="p-4 rounded-2xl bg-background/40 border border-border flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-bold text-foreground-muted uppercase tracking-wider">{record.title}</span>
                      {record.icon}
                    </div>
                    <div>
                      <p className="text-lg font-extrabold text-foreground">{record.value}</p>
                      <p className="text-[9px] text-foreground-muted mt-0.5 leading-relaxed">{record.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* ─── TAB 3: LOGBOOK REFLECTION INDEX ─── */}
          {activeTab === 'logbook' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Panel: Logs List */}
              <Card variant="primary" padding="lg" className="lg:col-span-4 h-[75vh] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4.5 h-4.5 text-primary" />
                      <h2 className="text-sm font-bold text-foreground uppercase tracking-wider">Log Index</h2>
                    </div>
                    <button
                      onClick={handleCreate}
                      className="p-1.5 rounded-lg bg-background border border-border hover:border-border-strong text-primary transition-all"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3 mb-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-foreground-muted" />
                      <input
                        type="text"
                        placeholder="Search logs..."
                        className="w-full bg-background border border-border-strong rounded-xl pl-9 pr-3 py-1.5 text-xs text-foreground outline-none focus:ring-1 focus:ring-primary/20 placeholder:text-foreground-muted"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div className="flex flex-wrap gap-1 bg-background/40 border border-border p-1 rounded-xl">
                      {(['all', 'daily', 'weekly', 'monthly', 'note'] as const).map(type => (
                        <button
                          key={type}
                          onClick={() => setTypeFilter(type)}
                          className={`flex-1 py-1 rounded-lg text-[9px] font-bold tracking-widest uppercase transition-all ${
                            typeFilter === type ? 'bg-primary/10 text-primary border border-primary/20' : 'text-foreground-muted hover:text-foreground'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-1 space-y-2.5 scrollbar-none mb-4">
                  {filteredEntries.map(entry => {
                    const active = entry.id === selectedId;
                    return (
                      <div
                        key={entry.id}
                        onClick={() => handleSelect(entry)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all ${
                          active ? 'bg-primary/5 border-primary/40' : 'bg-background-secondary/30 border-border hover:bg-background-secondary/70 hover:border-border-strong'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-bold text-xs text-foreground truncate max-w-[140px]">
                            {entry.title || 'Untitled Log'}
                          </span>
                          <span className="text-[8px] font-mono tracking-widest uppercase text-foreground-muted">
                            {entry.type}
                          </span>
                        </div>
                        <p className="text-[10px] text-foreground-muted truncate leading-relaxed mb-1">
                          {entry.content || 'Empty entry content...'}
                        </p>
                        <span className="text-[8px] font-mono text-foreground-muted opacity-50 flex items-center gap-1">
                          <Calendar className="w-2.5 h-2.5" />
                          {formatDate(entry.date)}
                        </span>
                      </div>
                    );
                  })}

                  {filteredEntries.length === 0 && (
                    <p className="text-center text-foreground-muted text-xs py-12">No logs found.</p>
                  )}
                </div>

                <div className="text-[9px] font-mono tracking-wider text-foreground-muted border-t border-border pt-3">
                  Total Pages: {logEntries.length} Entries
                </div>
              </Card>

              {/* Right Panel: notebook Editor */}
              <Card variant="primary" padding="xl" className="lg:col-span-8 h-[75vh] flex flex-col justify-between relative overflow-hidden">
                <div className="absolute inset-y-0 left-8 w-[1px] bg-red-500/10 pointer-events-none z-0" />

                {selectedEntry ? (
                  <div className="relative z-10 flex flex-col h-full justify-between">
                    <div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5 border-b border-border pb-4">
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            placeholder="Log Title..."
                            className="bg-transparent text-lg font-bold text-foreground focus:outline-none w-full border-b border-transparent focus:border-border-strong pb-1"
                            value={editorTitle}
                            onChange={e => setEditorTitle(e.target.value)}
                          />
                          <p className="text-[10px] text-foreground-muted flex items-center gap-1 mt-1 font-mono">
                            <Calendar className="w-3.5 h-3.5" /> Created on {formatDate(selectedEntry.date)}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <label className="text-[9px] font-bold tracking-wider text-foreground-muted uppercase">Type:</label>
                          <select
                            className={selectCls}
                            value={editorType}
                            onChange={e => setEditorType(e.target.value as any)}
                          >
                            <option value="daily">Daily Reflection</option>
                            <option value="weekly">Weekly Reflection</option>
                            <option value="monthly">Monthly Reflection</option>
                            <option value="note">Free Note</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 mb-5">
                      <textarea
                        placeholder="Begin writing your thoughts, wins, and logs here..."
                        className="w-full h-full bg-transparent text-sm leading-relaxed text-foreground-secondary focus:outline-none resize-none font-serif placeholder:italic"
                        value={editorContent}
                        onChange={e => setEditorContent(e.target.value)}
                      />
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-border mt-auto">
                      <Button variant="ghost" size="md" className="text-danger hover:bg-danger/10 border border-transparent hover:border-danger/20" onClick={handleDelete}>
                        <Trash2 className="w-4 h-4 mr-1.5" /> Delete Entry
                      </Button>
                      <Button variant="primary" size="md" onClick={handleSave}>
                        <Save className="w-4 h-4 mr-1.5" /> Save Entry
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 flex flex-col items-center justify-center text-center h-full py-16">
                    <FileText className="w-12 h-12 text-foreground-muted mb-4 opacity-30" />
                    <h3 className="text-base font-bold text-foreground mb-1">No Page Selected</h3>
                    <p className="text-foreground-muted text-xs max-w-xs leading-relaxed mb-6">
                      Select an entry from the index on the left, or create a brand new page to log reflections.
                    </p>
                    <Button variant="primary" size="md" onClick={handleCreate}>
                      <Plus className="w-4 h-4 mr-1.5" /> Create New Log
                    </Button>
                  </div>
                )}
              </Card>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

function formatNumber(num: number): string {
  if (!num) return '0';
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

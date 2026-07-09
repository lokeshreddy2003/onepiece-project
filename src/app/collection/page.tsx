'use client';
import { useState } from 'react';
import Header from "@/components/layout/Header";
import CollectibleCard, { type CollectibleData, rarityColors } from "@/components/collection/CollectibleCard";
import { useStore } from "@/lib/store";
import { Package, Search, Sparkles, X, Award, ShieldAlert, Calendar, HelpCircle, ShieldCheck, Lock, Unlock } from "lucide-react";
import { Card, Progress, Button } from "@/components/ui";
import { RewardService } from '@/services/RewardService';

export default function CollectionPage() {
  const { player, islands } = useStore();
  const [activeTab, setActiveTab] = useState<'fruits' | 'weapons' | 'titles' | 'achievements'>('fruits');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  
  // Specific group filters
  const [fruitCategoryFilter, setFruitCategoryFilter] = useState<string>('all');
  const [weaponRarityFilter, setWeaponRarityFilter] = useState<string>('all');
  const [achievementCategoryFilter, setAchievementCategoryFilter] = useState<string>('all');

  // Selected item for detail modal
  const [selectedItem, setSelectedItem] = useState<CollectibleData | null>(null);

  // Extract from unified player profile
  const devilFruits = player.collections.devilFruits || [];
  const weapons = player.collections.weapons || [];
  const achievements = player.collections.achievements || [];
  
  // Titles lists - compile from player collections (support both old string[] and new object formats)
  const defaultTitlesList = RewardService.getDefaultTitles();
  const titlesList = defaultTitlesList.map(t => {
    const unlockedList = (player.collections.unlockedTitles || []) as any[];
    const isUnlocked = unlockedList.some((existing: any) => {
      const name = typeof existing === 'string' ? existing : existing?.name;
      return name === t.name;
    });
    
    // Find date obtained
    const existingObj = unlockedList.find((existing: any) => {
      const name = typeof existing === 'string' ? existing : existing?.name;
      return name === t.name;
    });
    const obtainedDate = typeof existingObj === 'object' && existingObj?.obtainedDate ? (existingObj as any).obtainedDate : undefined;

    return {
      ...t,
      locked: !isUnlocked,
      obtainedDate,
    };
  });

  // Calculate statistics across all 4 categories
  const totalFruits = devilFruits.length;
  const unlockedFruits = devilFruits.filter(f => !f.locked).length;
  
  const totalWeapons = weapons.length;
  const unlockedWeapons = weapons.filter(w => !w.locked).length;

  const totalTitles = titlesList.length;
  const unlockedTitlesCount = titlesList.filter(t => !t.locked).length;

  const totalAchievements = achievements.length;
  const unlockedAchievements = achievements.filter(a => a.unlocked).length;

  const totalItems = totalFruits + totalWeapons + totalTitles + totalAchievements;
  const unlockedItems = unlockedFruits + unlockedWeapons + unlockedTitlesCount + unlockedAchievements;
  const overallCollectionProgress = totalItems > 0 ? Math.round((unlockedItems / totalItems) * 100) : 0;

  // ─── Filter Lists ──────────────────────────────────────────────────────────

  const filteredFruits: CollectibleData[] = devilFruits
    .filter(f => {
      const matchSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || (f.japaneseName && f.japaneseName.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchStatus = statusFilter === 'all' || (statusFilter === 'locked' ? f.locked : !f.locked);
      const matchCategory = fruitCategoryFilter === 'all' || f.category === fruitCategoryFilter;
      return matchSearch && matchStatus && matchCategory;
    })
    .map(f => ({
      id: f.name,
      name: f.name,
      subtitle: f.japaneseName,
      description: f.description,
      unlockCondition: f.unlockCondition || 'Special Milestone',
      locked: f.locked,
      obtainedDate: f.obtainedDate,
      category: f.category,
      rarity: f.category === 'Mythical Zoan' ? 'Mythic' : f.category === 'Ancient Zoan' ? 'Legendary' : f.category === 'Logia' ? 'Epic' : 'Rare',
      type: 'fruit',
      lore: (f as any).lore || 'A legendary mystical fruit that grants its user unique and powerful abilities in exchange for their ability to swim.',
      animeOwner: (f as any).animeUser || 'Unknown User',
    }));

  const filteredWeapons: CollectibleData[] = weapons
    .filter(w => {
      const matchSearch = w.name.toLowerCase().includes(searchQuery.toLowerCase()) || w.type.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || (statusFilter === 'locked' ? w.locked : !w.locked);
      const matchRarity = weaponRarityFilter === 'all' || w.rarity === weaponRarityFilter;
      return matchSearch && matchStatus && matchRarity;
    })
    .map(w => ({
      id: w.name,
      name: w.name,
      subtitle: w.type,
      description: `Sword Grade: ${(w as any).swordGrade || 'Grade Meito'}. ${w.description || 'A highly crafted combat weapon.'}`,
      unlockCondition: w.unlockCondition,
      locked: w.locked,
      obtainedDate: w.obtainedDate,
      rarity: w.rarity === 'Supreme' ? 'Mythic' : w.rarity === 'Legendary' ? 'Legendary' : w.rarity === 'Epic' ? 'Epic' : w.rarity === 'Rare' ? 'Rare' : 'Common',
      type: 'weapon',
      lore: (w as any).lore || 'A renowned Meito grade blade forged by master swordsmiths of the Grand Line.',
      animeOwner: (w as any).animeOwner || 'Grand Line Swordsman',
    }));

  const filteredTitles: CollectibleData[] = titlesList
    .filter(t => {
      const matchSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || t.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || (statusFilter === 'locked' ? t.locked : !t.locked);
      return matchSearch && matchStatus;
    })
    .map(t => ({
      id: t.name,
      name: t.name,
      subtitle: 'Cosmetic Prestige Rank',
      description: t.description,
      unlockCondition: t.unlockCondition,
      locked: t.locked,
      obtainedDate: t.obtainedDate,
      rarity: t.name === 'Emperor of the Sea' || t.name === 'Storm Breaker' ? 'Legendary' : t.name === 'Rookie' ? 'Common' : 'Rare',
      type: 'title',
      lore: 'Prestige title recognizing exceptional discipline and achievements on the Grand Line.',
      animeOwner: 'Grand Line Conqueror',
    }));

  const filteredAchievements: CollectibleData[] = achievements
    .filter(a => {
      const matchSearch = a.title.toLowerCase().includes(searchQuery.toLowerCase()) || a.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchStatus = statusFilter === 'all' || (statusFilter === 'locked' ? !a.unlocked : a.unlocked);
      const matchCategory = achievementCategoryFilter === 'all' || a.category === achievementCategoryFilter;
      return matchSearch && matchStatus && matchCategory;
    })
    .map(a => ({
      id: a.id,
      name: a.title,
      subtitle: `Badge: ${a.badge} | ${a.category}`,
      description: a.description,
      unlockCondition: a.unlocked ? 'Unlocked' : `Requirement: ${a.description}`,
      locked: !a.unlocked,
      obtainedDate: a.unlocked ? 'Unlocked' : undefined,
      category: a.category,
      rarity: a.category === 'Boss Battles' || a.category === 'Streaks' ? 'Epic' : 'Rare',
      type: 'achievement',
      lore: 'A mark of pride celebrating your real-life personal achievements and habit consistency.',
      animeOwner: player.name,
    }));

  const getActiveList = () => {
    if (activeTab === 'fruits') return filteredFruits;
    if (activeTab === 'weapons') return filteredWeapons;
    if (activeTab === 'titles') return filteredTitles;
    return filteredAchievements;
  };

  // Get active selected item colors
  const selectedStyling = selectedItem ? (rarityColors[selectedItem.rarity || 'Common'] || rarityColors.Common) : rarityColors.Common;

  return (
    <div className="flex-1 flex flex-col min-h-full bg-transparent relative page-enter">
      <Header />

      <div className="px-6 md:px-8 pb-16 flex-1 relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col gap-6 md:gap-8">
          
          {/* Progress Card */}
          <Card variant="hero" padding="lg">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-background border border-border-gold text-primary">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">Collection Logbook</h2>
                  <p className="text-foreground-muted text-[10px] tracking-widest uppercase mt-0.5">Collectibles & Achievements</p>
                </div>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-[10px] font-bold tracking-widest uppercase text-foreground-muted mb-0.5">Overall Progress</p>
                <p className="text-primary font-mono text-lg font-bold">{unlockedItems}/{totalItems} Unlocked</p>
              </div>
            </div>
            <div className="mt-5">
              <Progress value={overallCollectionProgress} variant="gold" size="xs" />
            </div>
          </Card>

          {/* Main Collection Interface */}
          <Card variant="primary" padding="lg">
            
            {/* Tabs & Search controls */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-6 border-b border-border pb-6">
              
              {/* Tab options */}
              <div className="flex flex-wrap items-center bg-background/50 border border-border p-1 rounded-2xl self-start">
                <button
                  onClick={() => { setActiveTab('fruits'); setSearchQuery(''); }}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all ${
                    activeTab === 'fruits' ? 'bg-primary/10 text-primary border-primary/20' : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  Devil Fruits ({unlockedFruits}/{totalFruits})
                </button>
                <button
                  onClick={() => { setActiveTab('weapons'); setSearchQuery(''); }}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all ${
                    activeTab === 'weapons' ? 'bg-primary/10 text-primary border-primary/20' : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  Weapons ({unlockedWeapons}/{totalWeapons})
                </button>
                <button
                  onClick={() => { setActiveTab('titles'); setSearchQuery(''); }}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all ${
                    activeTab === 'titles' ? 'bg-primary/10 text-primary border-primary/20' : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  Prestige Titles ({unlockedTitlesCount}/{totalTitles})
                </button>
                <button
                  onClick={() => { setActiveTab('achievements'); setSearchQuery(''); }}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-bold tracking-wider uppercase transition-all ${
                    activeTab === 'achievements' ? 'bg-primary/10 text-primary border-primary/20' : 'text-foreground-muted hover:text-foreground'
                  }`}
                >
                  Achievements ({unlockedAchievements}/{totalAchievements})
                </button>
              </div>

              {/* Search input */}
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground-muted" />
                <input
                  type="text"
                  placeholder={`Search ${activeTab === 'fruits' ? 'fruits' : activeTab === 'weapons' ? 'weapons' : activeTab === 'titles' ? 'titles' : 'achievements'}...`}
                  className="w-full bg-background border border-border-strong rounded-xl pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary/30 transition-all placeholder:text-foreground-muted"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>

            </div>

            {/* Filter controls row */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              
              {/* Status Filter */}
              <div className="flex items-center gap-1.5 bg-background border border-border-strong px-2.5 py-1 rounded-xl">
                <span className="text-[9px] font-bold uppercase tracking-wider text-foreground-muted mr-1.5">Status:</span>
                {(['all', 'unlocked', 'locked'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setStatusFilter(f)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition-all ${
                      statusFilter === f ? 'bg-primary/10 text-primary' : 'text-foreground-muted hover:text-foreground'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {/* Fruits category selector */}
              {activeTab === 'fruits' && (
                <div className="flex items-center gap-1.5 bg-background border border-border-strong px-2.5 py-1 rounded-xl">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-foreground-muted mr-1.5">Type:</span>
                  {['all', 'Paramecia', 'Logia', 'Zoan', 'Ancient Zoan', 'Mythical Zoan'].map(c => (
                    <button
                      key={c}
                      onClick={() => setFruitCategoryFilter(c)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition-all ${
                        fruitCategoryFilter === c ? 'bg-primary/10 text-primary' : 'text-foreground-muted hover:text-foreground'
                      }`}
                    >
                      {c === 'all' ? 'All' : c}
                    </button>
                  ))}
                </div>
              )}

              {/* Weapons rarity selector */}
              {activeTab === 'weapons' && (
                <div className="flex items-center gap-1.5 bg-background border border-border-strong px-2.5 py-1 rounded-xl">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-foreground-muted mr-1.5">Rarity:</span>
                  {['all', 'Common', 'Rare', 'Epic', 'Legendary', 'Supreme'].map(r => (
                    <button
                      key={r}
                      onClick={() => setWeaponRarityFilter(r)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition-all ${
                        weaponRarityFilter === r ? 'bg-primary/10 text-primary' : 'text-foreground-muted hover:text-foreground'
                      }`}
                    >
                      {r === 'all' ? 'All' : r === 'Supreme' ? 'Mythic' : r}
                    </button>
                  ))}
                </div>
              )}

              {/* Achievements category selector */}
              {activeTab === 'achievements' && (
                <div className="flex flex-wrap items-center gap-1.5 bg-background border border-border-strong px-2.5 py-1 rounded-xl">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-foreground-muted mr-1.5">Category:</span>
                  {['all', 'Journey', 'Haki', 'Discipline', 'Reading', 'Fitness', 'Career', 'Streaks', 'Boss Battles'].map(c => (
                    <button
                      key={c}
                      onClick={() => setAchievementCategoryFilter(c)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-wide uppercase transition-all ${
                        achievementCategoryFilter === c ? 'bg-primary/10 text-primary' : 'text-foreground-muted hover:text-foreground'
                      }`}
                    >
                      {c === 'all' ? 'All' : c}
                    </button>
                  ))}
                </div>
              )}

            </div>

            {/* Collectibles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {getActiveList().map(item => (
                <CollectibleCard
                  key={item.id}
                  item={item}
                  onClick={() => setSelectedItem(item)}
                />
              ))}
            </div>

            {getActiveList().length === 0 && (
              <div className="text-center py-16">
                <Sparkles className="w-8 h-8 text-foreground-muted mx-auto mb-3 opacity-30" />
                <p className="text-foreground-muted text-sm">No collectibles match your filters.</p>
              </div>
            )}

          </Card>

        </div>
      </div>

      {/* ─── COLLECTION DETAIL MODAL ─── */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" onClick={() => setSelectedItem(null)} />
          <div className="relative z-10 w-full max-w-xl bg-card-elevated border border-border-strong rounded-3xl p-8 shadow-[0_24px_80px_rgba(0,0,0,0.8)] animate-[scaleIn_0.2s_ease-out]">
            
            {/* Close Button */}
            <button 
              onClick={() => setSelectedItem(null)} 
              className="absolute top-5 right-5 text-foreground-muted hover:text-foreground p-1.5 rounded-lg hover:bg-white/[0.03] transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Rarity & Category Header */}
            <div className="mb-4">
              <span className={`text-[9px] font-bold tracking-[0.25em] uppercase px-3 py-1 rounded-full border ${selectedStyling.text} ${selectedStyling.border} ${selectedStyling.bg}`}>
                {selectedItem.rarity} {selectedItem.category || selectedItem.subtitle || 'Reward'}
              </span>
            </div>

            {/* Item Title */}
            <h3 className="text-xl font-black text-foreground tracking-wide mb-3 flex items-center gap-2">
              {selectedItem.name} 
              {selectedItem.locked && <Lock className="w-4 h-4 text-foreground-muted/45" />}
            </h3>

            {/* Animated Large Card Preview */}
            <div className={`w-full h-44 rounded-2xl bg-gradient-to-br ${selectedItem.type === 'fruit' ? 'from-purple-950/30 to-background/50' : selectedItem.type === 'weapon' ? 'from-amber-950/30 to-background/50' : 'from-primary/10 to-background/50'} border border-border-strong flex flex-col items-center justify-center mb-6 relative overflow-hidden`}>
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.01] to-transparent pointer-events-none" />
              <div className="text-center z-10 space-y-1">
                <span className="text-4xl block animate-bounce">{selectedItem.type === 'fruit' ? '🍇' : selectedItem.type === 'weapon' ? '⚔️' : selectedItem.type === 'title' ? '👑' : '🏆'}</span>
                <span className={`text-[10px] font-extrabold tracking-widest uppercase mt-2.5 block ${selectedItem.locked ? 'text-foreground-muted/40' : 'text-primary'}`}>
                  {selectedItem.locked ? 'Under Lock & Key' : 'Conquered'}
                </span>
              </div>
            </div>

            {/* Description & Lore */}
            <div className="space-y-4 pr-1 max-h-[30vh] overflow-y-auto scrollbar-none mb-6">
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-foreground-muted mb-1">Description</h4>
                <p className="text-foreground text-xs leading-relaxed">{selectedItem.description}</p>
              </div>

              {selectedItem.lore && (
                <div className="p-3.5 bg-background/50 border border-border-strong rounded-xl italic text-foreground-muted text-xs leading-relaxed relative">
                  <span className="absolute -top-2.5 left-3 px-2 bg-card-elevated text-[8px] font-bold tracking-widest text-primary uppercase">Grand Line Lore</span>
                  "{selectedItem.lore}"
                </div>
              )}

              {selectedItem.animeOwner && (
                <div className="flex items-center gap-2 text-xs text-foreground-muted">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-foreground-muted">Anime Owner/User:</span>
                  <span className="text-foreground font-semibold">{selectedItem.animeOwner}</span>
                </div>
              )}
            </div>

            {/* Condition & Unlock Info Footer */}
            <div className="space-y-2.5 pt-4 border-t border-border">
              <div className="flex items-start gap-2 text-xs text-foreground-muted leading-relaxed">
                <ShieldAlert className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>
                  <strong className="text-foreground-secondary uppercase tracking-widest text-[9px] mr-1.5">Milestone Target:</strong>
                  {selectedItem.unlockCondition}
                </span>
              </div>

              {!selectedItem.locked ? (
                <div className="flex items-center gap-2 text-xs text-success">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>
                    <strong className="text-success uppercase tracking-widest text-[9px] mr-1.5">Conquered Date:</strong>
                    {selectedItem.obtainedDate || 'July 9, 2026'}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-foreground-muted">
                  <HelpCircle className="w-4 h-4 text-foreground-muted/40 shrink-0" />
                  <span>Status: Locked in current timeline.</span>
                </div>
              )}
            </div>

            {/* Close action */}
            <div className="mt-6 flex justify-end">
              <Button variant="ghost" size="md" className="border border-border-strong px-6" onClick={() => setSelectedItem(null)}>
                Dismiss
              </Button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

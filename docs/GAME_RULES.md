# RPG Game Rules & Mechanics Playbook — Project One: Life RPG

This document acts as the definitive playbook for developers modifying XP values, Haki leveling math, bounty increases, streak multipliers, and boss battle calculations.

---

## 1. XP Progression Formulas

### 1.1 Captain's Level Math
Leveling up the captain uses a standard quadratic scaling progression curve:
$$\text{Next Level XP} = \text{Level} \times 1000$$
* Level 1 to 2: Requires 1000 cumulative XP.
* Level 2 to 3: Requires 2000 cumulative XP.
* To check level progression:
  ```typescript
  let level = player.level;
  let nextLevelXP = level * 1000;
  let totalXP = player.totalXP;
  while (totalXP >= nextLevelXP) {
    totalXP -= nextLevelXP;
    level++;
    nextLevelXP = level * 1000;
  }
  ```

### 1.2 Haki Level Math
Haki leveling scales using a separate formula:
$$\text{Next Haki Level XP} = \text{Haki Level} \times 500$$
Observation, Armament, and Conqueror track XP independently. Gains are triggered based on the task category:
* **Observation XP**: Granted by completing tasks in category *Learning* or *Planning*.
* **Armament XP**: Granted by completing tasks in category *Work* or *Fitness*.
* **Conqueror XP**: Granted by maintaining daily habit streak milestones.

---

## 2. Bounty Accrual
Bounty tracks the captain's overall productivity achievements:
$$\text{Bounty Increase} = \text{XP gained} \times 10,000\text{ Bellies}$$
Special bonuses (e.g. completing island milestones, defeating bosses) award flat bounty increases (e.g. 50,000,000 Bellies) which are appended to the cumulative score.

---

## 3. Habit Streak Multipliers & Discipline
Maintaining consecutive task completions increments the habit's chain length, providing XP multipliers to speed up leveling:

| Streak Range (Days) | Tier Designation | XP Multiplier |
| :---: | :--- | :---: |
| 1 - 2 | Rookie | ×1.0 |
| 3 - 6 | Super Rookie | ×1.2 |
| 7 - 14 | Grand Line Veteran | ×1.5 |
| 15 - 29 | New World Captain | ×2.0 |
| 30+ | Pirate King Tier | ×3.0 |

### Will of D. Shields
* **Earning Shields**: Completing 100% of all active daily tasks in a single day awards the player +1 Will of D. Shield (tracked under `shield_active` / `shield_used_date` in habits).
* **Using Shields**: If the player misses a daily task, the shield is consumed automatically. The chain length is preserved, preventing streak resets.

---

## 4. Boss Battles & Objective Progress
Milestones configured as "Boss Battles" have custom parameters:
* **Objective Target**: A numerical value (e.g., target: 10).
* **Progress Action**: Linking standard tasks to the milestone. Completing a linked task increments progress by 1.
* **Defeating the Boss**: When progress meets or exceeds the target objective, the boss is marked as defeated. The milestone status updates to `Completed`, and the captain is awarded custom XP rewards and unlocked treasury collections.
* **Island Bosses**: Defeating the island boss (by completing its progress bar) unlocks navigation access to the next island along the Grand Line timeline.

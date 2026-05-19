# User Stories — Main Flows

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

---

## US-01: Clock In / Clock Out 🟢

**As a** worker,
**I want to** clock in when I start working and clock out when I stop,
**So that** I have an accurate record of my work hours.

### Flow
1. Open Clockinho extension popup
2. See real-time clock (HH:MM:SS)
3. Click "Clock In" → entry created with current time
4. See elapsed timer counting up
5. See predicted clock-out time based on daily target + break
6. Click "Clock Out" → entry completed, total updated

### Edge Cases
- Cannot clock in if already clocked in (error shown)
- If I forget to clock out, system auto-closes after 9 hours as "incomplete"

---

## US-02: Manual Time Entry 🟢

**As a** worker,
**I want to** manually add, edit, or delete time entries,
**So that** I can correct mistakes or record time retroactively.

### Flow
1. Navigate to desired day via DateSelector
2. Click "+ Add Entry" → form opens
3. Enter start time and end time
4. Save → entry created as "complete"
5. Or click edit on existing entry → form pre-fills
6. Or click delete → confirmation → entry removed

### Edge Cases
- Overlapping entries are rejected with error message
- Creating an entry without end time creates an "active" entry

---

## US-03: View Daily Summary 🟢

**As a** worker,
**I want to** see all my time entries for a specific day with total hours,
**So that** I know how much I worked today.

### Flow
1. Open extension → defaults to today
2. See list of entries sorted by start time (oldest first)
3. See total minutes worked (excludes active entries)
4. Navigate to previous/next day or click "Today"
5. Day of week shown below date

---

## US-04: Set Monthly Goal 🟢

**As a** worker,
**I want to** set a monthly work hours target and track my progress,
**So that** I can pace my work throughout the month.

### Flow
1. Switch to "Month" view
2. System prompts with suggested goal (workdays × daily target)
3. Accept suggestion or enter custom value → goal saved
4. See progress bar: worked hours, target, percentage
5. Navigate between months

### Edge Cases
- Can skip prompt (per session, not persisted)
- Can edit or remove goal via editor modal
- Percentage can exceed 100%

---

## US-05: Auto-Fill Beefor Timesheet 🟢

**As a** worker,
**I want to** automatically fill my Beefor timesheet from my Clockinho entries,
**So that** I don't have to manually type the same times twice.

### Flow
1. Open Beefor timesheet page in browser
2. Open Clockinho extension → "Fill Day" / "Fill Month" buttons appear
3. Click "Fill Day" → current day's row filled from entries
4. Or click "Fill Month" → all rows filled
5. Optionally enable "Gen" checkbox for days without data (randomized times)

### Edge Cases
- Only "complete" entries with endTime are sent to Beefor
- 2 entries fill 4 fields (Entrada, Int1, Ret1, Int2)
- 1 entry fills 2 fields (Entrada, Saída)
- Angular Material requires specific event dispatch (input, change, blur)

---

## US-06: Auto Clock-In/Out 🟢

**As a** worker,
**I want to** have Clockinho automatically clock me in and out at scheduled times,
**So that** I don't forget to track my hours.

### Flow
1. Open Preferences → Auto Clock-In section
2. Enable auto clock-in, set time (e.g., 09:00), select weekdays
3. Enable auto clock-out, set time (e.g., 18:00)
4. System automatically creates/completes entries at configured times

### Edge Cases
- Clock-in only fires on configured weekdays
- Clock-out fires on any day (safety net)
- Triggers on exact minute match only — may miss if service worker delays
- No entry created if one is already active (clock-in)

---

## US-07: Export and Import Data 🟢

**As a** worker,
**I want to** export my data as a file and import it later,
**So that** I can back up my time records or transfer them between devices.

### Flow
1. Click "Export" → JSON file downloaded
2. Click "Import" → file picker opens
3. Select previously exported JSON file
4. System merges: imported days replace existing, other days preserved
5. Alert shows statistics (days affected, entries added/replaced)

### Edge Cases
- Import rejects files with wrong version
- Import replaces entire days (not individual entries)
- Goals and preferences are NOT included in export

---

## US-08: Configure Preferences 🟢

**As a** worker,
**I want to** customize my theme, daily target, break duration, and work schedule,
**So that** the system works according to my needs.

### Flow
1. Click settings icon → PreferencesPage opens
2. Choose theme: light / dark / system
3. Set daily target hours (0–24) and break duration (0–4h)
4. Set work start/end times
5. Adjust randomness threshold for Beefor time generation
6. Close settings → changes saved immediately

### Edge Cases
- Invalid time format rejected
- End time must be after start time
- Theme applies instantly via CSS class toggle

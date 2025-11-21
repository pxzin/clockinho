# Component Contracts

**Date**: 2025-11-21
**Feature**: 001-clock-in-tracker

## Primitive Components

### Button

```typescript
interface ButtonProps {
  variant?: 'solid' | 'outline' | 'ghost'  // default: 'solid'
  color?: 'primary' | 'gray' | 'danger'    // default: 'primary'
  size?: 'sm' | 'md' | 'lg' | 'full'       // default: 'md'
  disabled?: boolean                        // default: false
  onclick?: () => void
}
```

**Slots**: default (button content)

### Card

```typescript
interface CardProps {
  class?: string  // Additional CSS classes
}
```

**Slots**: default (card content)

### Input

```typescript
interface InputProps {
  type?: 'text' | 'time' | 'date'  // default: 'text'
  value?: string
  placeholder?: string
  disabled?: boolean
  oninput?: (value: string) => void
}
```

### Icon

```typescript
interface IconProps {
  name: string   // UnoCSS icon class (e.g., 'i-mdi-clock')
  class?: string
}
```

---

## Feature Components

### Clock

Live display of current time.

```typescript
interface ClockProps {
  // No props - displays current time
}
```

**Behavior**:
- Updates every second
- Displays in user's local timezone
- Format: `HH:mm:ss`

### DateSelector

Navigate between dates.

```typescript
interface DateSelectorProps {
  value: Date
  onchange: (date: Date) => void
}
```

**Behavior**:
- Shows current selected date
- Previous/Next day buttons
- "Today" quick-jump when not on today

### DayEntries

Display time entries for a specific day.

```typescript
interface DayEntriesProps {
  date: string              // YYYY-MM-DD
  entries: TimeEntry[]
  totalMinutes: number
  onEdit: (id: string) => void
  onDelete: (id: string) => void
}
```

**Behavior**:
- Lists all entries for the day
- Shows duration for each entry
- Shows total hours/minutes
- Edit/Delete actions per entry
- Visual indicator for incomplete entries
- Shows "No entries" empty state

### EntryForm

Create or edit a time entry.

```typescript
interface EntryFormProps {
  mode: 'create' | 'edit'
  entry?: TimeEntry          // Required for edit mode
  onSubmit: (data: EntryFormData) => void
  onCancel: () => void
}

interface EntryFormData {
  startTime: string          // ISO 8601
  endTime: string | null     // ISO 8601 or null
}
```

**Behavior**:
- Date picker for date
- Time picker for start/end times
- Validates endTime > startTime
- Shows validation errors inline
- Submit/Cancel buttons

### Header

App header with title and actions.

```typescript
interface HeaderProps {
  subtitle?: string
}
```

**Slots**: actions (right-side action buttons)

**Behavior**:
- Displays app name "Clockinho"
- Optional subtitle
- Actions slot for settings/export buttons

### ClockInButton

Main clock-in/out action button.

```typescript
interface ClockInButtonProps {
  activeEntry: TimeEntry | null
  onClockIn: () => void
  onClockOut: () => void
}
```

**Behavior**:
- If no active entry: Shows "Clock In" button
- If active entry: Shows "Clock Out" button with elapsed time
- Elapsed time updates every second
- Different visual states (green for in, red for out)

---

## State Components

### EmptyState

```typescript
interface EmptyStateProps {
  message: string
  icon?: string  // UnoCSS icon class
}
```

### LoadingState

```typescript
interface LoadingStateProps {
  message?: string  // default: "Loading..."
}
```

### ErrorState

```typescript
interface ErrorStateProps {
  message: string
  onRetry?: () => void
}
```

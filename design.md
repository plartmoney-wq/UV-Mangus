# Reels Uniqualizer — Design Document

## App Concept
An offline mobile tool that takes a short video (up to 15 seconds) and produces 1–10 visually near-identical but technically distinct copies, defeating perceptual and exact-hash duplicate detection used by platforms like Instagram Reels.

---

## Brand & Color Palette

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| primary | #7C3AED | #9B59FF | Purple — creative/tech brand |
| background | #0D0D0D | #0D0D0D | Near-black (always dark app) |
| surface | #1A1A2E | #1A1A2E | Card backgrounds |
| foreground | #F0F0F0 | #F0F0F0 | Primary text |
| muted | #8A8A9A | #8A8A9A | Secondary text |
| border | #2A2A3E | #2A2A3E | Dividers |
| success | #22C55E | #4ADE80 | Done/saved |
| warning | #F59E0B | #FBBF24 | Caution |
| error | #EF4444 | #F87171 | Errors |

The app is intentionally dark-only — matches the aesthetic of video editing tools and reduces eye strain during media work.

---

## Screen List

### 1. Home Screen (`/`)
- App logo + name at top
- Large "Выбрать видео" (Select Video) button — primary CTA
- Recent history list (last 5 processed videos with thumbnails)
- Bottom tab: Home | History

### 2. Mode Selection Screen (`/mode`)
- Shows selected video thumbnail + duration
- Two large mode cards:
  - **Одна уникализация** (Single) — icon: film strip
  - **Множественная (2–10 копий)** (Batch) — icon: copy stack
- "Назад" back button

### 3a. Single Mode — Preset/Manual Toggle (`/single`)
- Segmented control: **Пресет** / **Ручная настройка**
- **Preset tab**: 3 cards — Soft / Medium / Hard with description + strength indicator
- **Manual tab**: Tabbed sliders (Геометрия / Цвет / Текстура / Звук / Контейнер)
  - Each slider has label, value display, and step-accurate input
  - "Рандомизировать" button to fill from a preset
- "Обработать" (Process) CTA at bottom

### 3b. Batch Mode (`/batch`)
- Preset selector: Soft / Medium / Hard cards
- Copy count stepper: 2–10 (large +/- buttons)
- "Запустить" (Start) CTA

### 4. Progress Screen (`/progress`)
- Video thumbnail + filename
- Per-copy progress bar (in batch mode: list of N bars)
- Overall progress bar
- "Отмена" (Cancel) button
- Keep screen awake during processing

### 5. Results Screen (`/results`)
- Grid of output thumbnails with file names
- Per-item: "Сохранить" (Save to gallery) + "Поделиться" (Share)
- "Сохранить все" (Save All) button
- "Обработать ещё" (Process Another) → back to Home

### 6. History Screen (`/history` tab)
- FlatList of past processing sessions
- Each item: date, source video name, number of outputs, preset used
- Tap to view results again (if files still exist)

---

## Key User Flows

### Single Uniqualization (Preset)
Home → Select Video → Mode: Single → Preset: Medium → Process → Progress → Results → Save

### Single Uniqualization (Manual)
Home → Select Video → Mode: Single → Manual → Adjust Sliders → Process → Progress → Results → Share

### Batch Uniqualization
Home → Select Video → Mode: Batch → Preset: Hard → Count: 5 → Start → Progress (5 bars) → Results → Save All

---

## Navigation Architecture
- **Tab Bar**: Home | History (2 tabs, no auth needed)
- **Stack Navigator** within Home tab: Home → Mode → Single/Batch → Progress → Results
- No backend required — all local AsyncStorage + expo-media-library

---

## Component Hierarchy

- `PresetCard` — Soft/Medium/Hard card with strength bar
- `ParamSlider` — Label + Slider + numeric input field
- `ParamTabView` — Tabbed container for slider groups
- `VideoThumbnail` — Thumbnail with duration badge
- `ProgressItem` — Single file progress bar with status
- `ResultItem` — Output file card with save/share actions

# Reels Uniqualizer — TODO

## Branding & Setup
- [x] Generate app logo (purple film/video theme)
- [x] Update theme colors (dark purple palette)
- [x] Update app.config.ts branding
- [x] Configure icon-symbol.tsx with required icons

## Navigation Structure
- [x] Configure tab bar: Home + History tabs
- [x] Set up stack navigation within Home tab
- [x] Create all screen files (mode, single, batch, progress, results, history)

## Core Logic (lib/)
- [x] Create preset definitions (Soft/Medium/Hard ranges)
- [x] Create parameter types and interfaces
- [x] Implement random parameter generator with preset bounds
- [x] Implement batch distance-check (ensure copies differ enough)
- [x] Implement video processing simulation (expo-video + metadata randomization)
- [x] Implement export pipeline (save to MediaLibrary)
- [x] Implement history storage (AsyncStorage)

## Home Screen
- [x] App logo + title header
- [x] "Выбрать видео" primary button (expo-image-picker)
- [x] Recent history list with thumbnails

## Mode Selection Screen
- [x] Video thumbnail preview
- [x] Single vs Batch mode cards

## Single Mode Screen
- [x] Preset / Manual segmented control
- [x] Preset cards (Soft/Medium/Hard)
- [x] Manual parameter sliders (4 tabs: Геометрия/Цвет/Текстура/Звук)
- [x] Randomize button in manual mode
- [x] Process button

## Batch Mode Screen
- [x] Preset selector cards
- [x] Copy count stepper (2–10)
- [x] Start button

## Progress Screen
- [x] Per-copy progress bars
- [x] Overall progress bar
- [x] Cancel button
- [x] Keep screen awake

## Results Screen
- [x] Output file cards
- [x] Per-item save + share buttons
- [x] Save All button
- [x] Process Another button

## History Screen
- [x] FlatList of past sessions with preset badge
- [x] Clear history action

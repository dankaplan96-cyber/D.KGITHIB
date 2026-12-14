# HANDOVER-NEWPC · the local agent moves to the user's new desktop (RTX 4060) · 14.12.2026

Written by the new machine's local agent, like `HANDOVER-DESKTOP.md`.

## The machine
Desktop (bought second-hand, 12.12.2026): Gigabyte B760M DS3H DDR4 (BIOS F24a), Intel Core i5-12400F (no integrated
GPU: everything runs on the one card), NVIDIA GeForce RTX 4060 8 GB (Gigabyte, driver 621.47), 32 GB DDR4, Windows 11 Pro
26H2 build 26300, a Samsung 4K monitor at 60 Hz. C: Kingston A400 240 GB SATA (about 120 GB free before the setup),
D: Transcend 1 TB SATA (about 900 GB free). No NVMe.

## Set up (by `tools/setup/new-computer.ps1`, run in the Terminal panel, outside the app's container)
| Tool | Here |
|---|---|
| Git | 2.56.1.windows.2 (GCM; **the user has not signed in to GitHub yet**, so no push has been tried from here before this one) |
| Node | 26.15.0 (LTS) |
| Python | 3.12.10 (`py -3`) + numpy 2.5.5 (no Pillow) |
| Blender | 5.3.1 (`C:\Program Files\Blender Foundation\Blender 5.3\`) |
| Playwright | 1.64.1 (`tools/testlab`), Chromium 1248; per-app "High performance" set for it |
| The clone | `C:\Users\danka\dev\D.KGITHIB`, branch `ccr-c1c2c4b9-dep6ed` |
| Memory | the 13 files copied to `%USERPROFILE%\.claude\projects\C--Users-danka-dev-D-KGITHIB\memory\`; `lba3-local-setup.md` rewritten for this machine |
| The game's desktop app | **0.51.0 installed** (INSTALL-149, built here) |

**Checks run:** `tests/module-parse.mjs` PASS (674 files); `npx playwright --version` 1.64.1; the installed 0.51.0's
title on a separate profile (INSTALL-149).

## Missing / not done
- **The GOG originals (LBA1, LBA2): not installed.** The curator work (27a), race checks and `studyrender.py` cannot run
  here until the user installs them from GOG Galaxy.
- **The Test Lab's Electron:** `tools/testlab/node_modules/electron/dist/electron.exe` is not there after `npm install`
  (the script's GPU step listed only Chromium). Not looked into yet; `npm start` in the Test Lab is untested.
- **The Blender bridge** (`discover`, `smoke.mjs`) not run on this machine yet.
- **The user's saves** are not here (the game's profile is new and empty).
- `lba-study`, the curator `ref\` renders, portable builds, `lba3-bench`: not here (rebuildable).
- **Computer use** (looking at the screen, real keys) is not set up for the agent yet on this machine; it needs the user
  once at the computer. Until then, checks are Playwright only.
- No frame-time or performance numbers were taken on this machine.

## Pitfalls met here
- The Claude app is packaged (MSIX), as on the GTX 1050 laptop: installs, registry writes and pushes go through the
  Terminal panel with a script file.
- **The Desktop folder is inside OneDrive** (`C:\Users\danka\OneDrive\Desktop`); `%USERPROFILE%\Desktop` does not exist.
  Use `[Environment]::GetFolderPath('Desktop')`.
- No git identity is configured on this machine; commits here pass it per command.

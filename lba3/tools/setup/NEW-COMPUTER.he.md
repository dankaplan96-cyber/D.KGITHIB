# מחשב חדש לסוכן המקומי

## 1. אפליקציית Claude
מורידים מ־claude.ai/download, מתקינים ונכנסים לחשבון.

## 2. הסקריפט (פעם אחת, כ־20–40 דקות)
1. פותחים את תפריט התחל, כותבים PowerShell ופותחים אותו. **לא** מתוך אפליקציית Claude.
2. מדביקים את השורה הזו ולוחצים Enter:

```
irm https://raw.githubusercontent.com/dankaplan96-cyber/D.KGITHIB/ccr-c1c2c4b9-dep6ed/lba3/tools/setup/new-computer.ps1 | iex
```

3. אם Windows שואל "לאפשר שינויים?", עונים כן. בסוף כתוב Done.

הסקריפט מתקין Git, Node, Python ו־Blender, ומוריד את המשחק לתיקייה `C:\Users\<שם המשתמש>\dev\D.KGITHIB`. הוא גם מכין את כלי הבדיקה ואת הזיכרון של הסוכן. אין בו סיסמאות.

## 3. חיבור הסוכן
1. באפליקציית Claude: לשונית **Code**, ובוחרים את התיקייה `dev\D.KGITHIB`.
2. מדביקים לסוכן:

> אתה הסוכן המקומי של LBA3 במחשב חדש. קרא את lba3/tools/setup/NEW-COMPUTER.he.md ואת lba3/tools/testlab/HANDOVER-DESKTOP.md, בדוק שההתקנה עבדה (node, git, Blender, npx playwright בתיקיית tools/testlab, והבדיקה tests/module-parse.mjs), וכתוב לי בעברית מה חסר. אחר כך תעשה git pull של ccr-c1c2c4b9-dep6ed וקרא את 'Status 14.12' בסוף CLOUD_ORDERS.md, ובצע את ORDER-149. רק כשאני לא משחק.

בפעם הראשונה שהסוכן דוחף קוד, Git יבקש להתחבר ל־GitHub. מתחברים עם החשבון שלך.

## 4. השמירות מהמחשב הישן
מעתיקים את התיקייה `%APPDATA%\LBA3 The Awakening` מהמחשב הישן לאותו מקום במחשב החדש, לפני שפותחים את המשחק.

## לסוכן (English)
- What the script does and doesn't do: the header of `new-computer.ps1`. It runs again safely; each step is skipped when already done.
- Not done by it: the GOG originals (LBA1/LBA2, for the curator: install from GOG Galaxy); `lba-study` and the curator `ref\` renders (rebuildable); the per-app GPU preference for the Chrome you benchmark with and for the installed game (set by hand, Settings → Display → Graphics).
- Write `tools/testlab/HANDOVER-NEWPC.md` like `HANDOVER-DESKTOP.md`: the machine, what was set up, what is missing. Then do ORDER-149.

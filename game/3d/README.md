# בופי מן בתלת ממד

`../boffiman-3d.html` הוא קובץ אחד שעומד בפני עצמו: המשחק המלא, כל 21 האזורים וכל האויבים בתלת ממד.
הלוגיקה, הטקסטים והקרב מגיעים מ־`../index.html`, שרק נקרא ולא משתנה.
השמירות נפרדות (`b3d:`). אם אין שמירה בתלת ממד, נקראת השמירה של הגרסה הרגילה, בלי לשנות אותה.

- `src/kit.py`, `chars.py`, `street.py`, `world.py`, `foes.py`: המודלים, נבנים בבלנדר (`pip install bpy`): `python src/world.py world.glb`
- `pack-chars.mjs`, `pack-street.mjs`, `pack-kit.mjs`: דחיסה אל `models/`: `node pack-kit.mjs world.glb models/world.glb`
- `src/main.js`: תצוגה (three.js), מצלמה, אור, דמויות · `world.js`: בניית האזורים והזירות
- `src/fight.js`: אנימציות הקרב והבימוי · `ui.js`: ממשק הקרב, דיוקנאות, מסך פתיחה
- `src/film.js`: סרטון הפתיחה (הזמנים, הכתוביות והצלילים נשארים במשחק עצמו) · המודלים שלו: `python src/film.py film.glb rubik-hebrew-900-normal.woff`, ואז `pack-kit.mjs` (הגופן Rubik 900 מהחבילה `@fontsource/rubik`)
- `fonts/`: הגופן Amatic SC לפתק שעל המקרר (רישיון OFL, מצורף)
- `src/start.js`: טעינה והתחלה · `iso.js`: הפרדת השמירות
- בנייה: `npm install && python3 build.py`
- בדיקות: `GAME=boffiman-3d.html node ../tests/smoke.js`

`?q=0` עד `?q=4` בכתובת נועל רמת איכות. בלי זה האיכות יורדת לבד כשהמכשיר מתקשה.

# דוגמת תלת ממד

`../boffiman-3d.html` הוא קובץ אחד שעומד בפני עצמו: רחוב העיר והקרבות שלו בתלת ממד.
הלוגיקה, הטקסטים והקרב מגיעים מ־`../index.html`, שרק נקרא ולא משתנה. השמירות של הדוגמה נפרדות (`demo3d:`).

- `src/kit.py`, `src/chars.py`, `src/street.py`: המודלים, נבנים בבלנדר (`pip install bpy`): `python src/chars.py chars.glb`
- `pack-chars.mjs`, `pack-street.mjs`: דחיסה אל `models/`: `node pack-chars.mjs chars.glb models/chars.glb`
- `src/main.js`: התצוגה (three.js): מצלמה, אור, תנועה, קרב
- `src/demo.js`: ההתחלה והכפתורים של הדוגמה
- בנייה: `npm install && python3 build.py`

`?q=0` עד `?q=4` בכתובת נועל רמת איכות. בלי זה האיכות יורדת לבד כשהמכשיר מתקשה.

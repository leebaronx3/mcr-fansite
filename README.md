# עליית הגג: אתר מעריצים ל-My Chemical Romance

כדי לראות את האתר: לחיצה כפולה על `dist/index.html`. לא צריך שרת או אינטרנט.

כדי לפתח:

    npm install
    npm run dev      # שרת פיתוח
    npm run build    # בודק טיפוסים ובונה מחדש את dist/index.html

איפה משנים דברים:

- `src/content.ts`: כל הטקסטים, כל אחד בעברית ובאנגלית (`{ he, en }`)
- `src/stage/palettes.ts`: הצבעים של כל תקופה
- `src/stage/sets.ts`: התפאורות התלת-ממדיות (Three.js)
- `src/stage/createStage.ts`: תנועת המצלמה
- `src/components/Scene.tsx`: איורים שטוחים, למחשבים בלי WebGL

העיצוב הקודם שמור ב-`versions/v1.html`.

האתר לא רשמי. האיורים מקוריים, ואין בו מילות שירים, עטיפות אלבומים או תמונות של הלהקה.
המידע נכון לדצמבר 2026.

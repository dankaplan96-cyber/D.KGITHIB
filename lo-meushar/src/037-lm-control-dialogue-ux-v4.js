
(function(){
  "use strict";
  const $ = (id)=>document.getElementById(id);
  const safe = (fn)=>{ try{return fn();}catch(e){ console.warn("lm-v4",e); } };

  /* 2) דיאלוגים טבעיים יותר — פחות נאומים, יותר אנשים שמדברים */
  const N = {
    d_opening:[
      {s:"n",t:"ירושלים בלילה. פח ירוק, קיר עייף, ומדבקה אחת שמחכה בכיס."},
      {s:"eilam",t:"טוב. רק עין אחת. אם זה נראה טיפשי — אני אומר שזה היה ניסוי."},
      {s:"dan",t:"מעולה. ואם מישהו שואל, אני לא מכיר אותך. אני פשוט עומד לידך באהבה."},
      {s:"pablo",t:"מיאו."},
      {s:"dan",t:"פיץ בעד. זה אומר כלום, אבל בביטחון."},
      {s:"latifa",t:"..."},
      {s:"eilam",t:"ניקס שופטת."},
      {s:"dan",t:"ניקס תמיד שופטת. תדביק כבר."}
    ],
    d_dan_join:[
      {s:"dan",t:"אתה עומד מול הקיר כבר חמש דקות."},
      {s:"eilam",t:"אני בודק קומפוזיציה."},
      {s:"dan",t:"אתה בודק אם מותר לך להתקיים. אותו דבר, רק עם פחות צבע."},
      {s:"eilam",t:"אפשר משפט קצת פחות מדויק?"},
      {s:"dan",t:"לא. אבל אני פה."},
      {end:()=>{ if(typeof addParty==="function")addParty("dan"); if(typeof bond==="function")bond("dan"); }}
    ],
    d_dan_chat:[
      {s:"dan",t:"מה עכשיו?"},
      {s:"eilam",t:"אני מתלבט אם זה יותר מדי."},
      {s:"dan",t:"זה פח. אם הוא ישרוד את העירייה, הוא ישרוד אותך."},
      {s:"eilam",t:"אתה ממש עוזר, תודה."},
      {s:"dan",t:"אני יודע. זה מעצבן."}
    ],
    d_pablo_join:[
      {s:"n",t:"משהו נופל מאחורי הפח."},
      {s:"pablo",t:"מיאו."},
      {s:"eilam",t:"פיץ, לא."},
      {s:"dan",t:"מאוחר מדי. הוא כבר החליט שזה שלו."},
      {s:"n",t:"פיץ מצטרף, בעיקר כי אף אחד לא ביקש ממנו."},
      {end:()=>{ if(typeof addParty==="function")addParty("pablo"); }}
    ],
    d_pablo_chat:[
      {s:"pablo",t:"מיאו."},
      {s:"eilam",t:"זה לא הסבר."},
      {s:"pablo",t:"מיאו."},
      {s:"dan",t:"הוא אמר שהוא מצא משהו, אבל הוא לא מתחייב משפטית."}
    ],
    d_latifa_join:[
      {s:"n",t:"ניקס מופיעה על ארון חשמל כאילו היא הייתה שם כל הזמן."},
      {s:"latifa",t:"ראיתי אותך מדביק עיניים על דברים שלא ביקשו."},
      {s:"eilam",t:"זה נשמע כמו ביקורת."},
      {s:"latifa",t:"זה נשמע כמו אמת."},
      {s:"dan",t:"היא איתנו?"},
      {s:"latifa",t:"אני לא 'איתכם'. אני פשוט הולכת באותו כיוון."},
      {end:()=>{ if(typeof addParty==="function")addParty("latifa"); }}
    ],
    d_latifa_chat:[
      {s:"latifa",t:"הנקודה הזאת לא סתם זוהרת. היא רוצה שתשים לב."},
      {s:"eilam",t:"את תמיד נשמעת כאילו את יודעת משהו."},
      {s:"latifa",t:"כי בדרך כלל כן."}
    ],
    d_adi_eyes:[
      {s:"adi",t:"הבאתי לך עוד עיניים."},
      {s:"eilam",t:"עוד?"},
      {s:"adi",t:"כן. אל תעשה את הפרצוף הזה. אתה אוהב שאובייקטים מסתכלים על אנשים."},
      {s:"dan",t:"זו כנראה ההגדרה הכי מדויקת לאמנות שלך."},
      {s:"adi",t:"תדביק איפה שזה מציק. אם זה לא מציק לאף אחד, פספסת."},
      {end:()=>{ if(typeof flag==="function")flag("got_eye_stickers"); if(typeof qStart==="function")qStart("q_eye_first"); if(typeof crystals==="function")crystals(2); if(typeof G!=="undefined"&&G&&G.inv)G.inv.eye_stickers=(G.inv.eye_stickers||0)+3; if(typeof toast==="function")toast("👁️","קיבלת 3 מדבקות עיניים"); }}
    ],
    d_adi_chat:[
      {s:"adi",t:"נו? הדבקת?"},
      {s:"eilam",t:"אני מחכה לרגע הנכון."},
      {s:"adi",t:"הרגע הנכון זה בדרך כלל הרגע שלפני שאתה בורח ממנו."}
    ],
    d_andy_join:[
      {s:"andy",t:"אני לא בא לעצור את המשחק. רק לוודא שאתה שם לב מתי הוא משחק בך."},
      {s:"eilam",t:"זה משפט מטפל מאוד."},
      {s:"andy",t:"נכון. ועדיין שימושי."},
      {s:"andy",t:"כשהכול נהיה חזק מדי — עוצרים רגע, בודקים מה באמת קרה, ואז בוחרים פעולה אחת קטנה."},
      {end:()=>{ if(typeof addParty==="function")addParty("andy"); if(typeof flag==="function")flag("dbt_unlocked"); if(typeof toast==="function")toast("🧠","נפתח כלי: לעצור רגע"); }}
    ],
    d_andy_chat:[
      {s:"andy",t:"מה העובדה, ומה הפרשנות?"},
      {s:"eilam",t:"העובדה: מישהו מחק לי מדבקה. הפרשנות: אסור לי לעשות כלום."},
      {s:"andy",t:"יפה. עם העובדה אפשר לעבוד. עם הפרשנות אפשר להתווכח."}
    ],
    d_ariela_chat:[
      {s:"ariela",t:"סליחה שנעלמתי."},
      {s:"eilam",t:"לא ידעתי אם להיעלב או לדאוג."},
      {s:"ariela",t:"גם אני לא ידעתי. אז פשוט לא עניתי. לא גאה בזה."},
      {s:"eilam",t:"תודה שאמרת את זה ככה."},
      {end:()=>{ if(typeof qStart==="function")qStart("q_ariela_absence"); if(typeof flag==="function")flag("ariela_spoke_plain"); }}
    ],
    d_shosh_chat:[
      {s:"shosh",t:"אני לא אומרת כלום. תעשה מה שאתה רוצה."},
      {s:"eilam",t:"אמא, זה בדרך כלל אומר שיש הרבה מה להגיד."},
      {s:"shosh",t:"אני רק רוצה שיהיה לך טוב. וגם שתחשוב קצת איך זה נראה."},
      {s:"dan",t:"הנה, הגיעה המילה 'נראה'. ידעתי שהיא בדרך."},
      {s:"eilam",t:"אני שומע אותך. ואני עדיין אחליט בעצמי."},
      {end:()=>{ if(typeof qStart==="function")qStart("q_shosh_boundary"); if(typeof flag==="function")flag("shosh_boundary_open"); }}
    ],
    d_chen_chat:[
      {s:"chen",t:"רגע, למה לא קראת לי? אני באה."},
      {s:"eilam",t:"סיון, אני צריך לעשות את זה בקצב שלי."},
      {s:"chen",t:"אז אני אהיה בשקט."},
      {s:"dan",t:"זו הבטחה או פתיח לדרמה?"},
      {s:"eilam",t:"אני רוצה אותך בחיים שלי, אבל לא בכל רגע ולא בכל החלטה."},
      {end:()=>{ if(typeof qStart==="function")qStart("q_chen_boundary"); if(typeof flag==="function")flag("chen_boundary_open"); }}
    ],
    d_inspector:[
      {s:"inspector",t:"מי אחראי לזה?"},
      {s:"eilam",t:"על מה בדיוק?"},
      {s:"inspector",t:"על זה שיש לפח הבעה."},
      {s:"dan",t:"הוא היה נראה עצוב עוד קודם. פשוט עכשיו יש לו פנים."},
      {s:"inspector",t:"זה לא מאושר."},
      {s:"eilam",t:"כן. הבנתי את הקונספט."}
    ],
    d_malbin_intro:[
      {s:"n",t:"הרולר שלו נגרר על הקיר ומשאיר אחריו שקט לבן."},
      {s:"malbin",t:"לא אישי. פשוט מוחקים."},
      {s:"eilam",t:"בשבילך זה לא אישי. בשבילי זה היה לילה שלם."},
      {s:"dan",t:"אפשר להתחיל בזה שלא נותנים לו להתקרב לקיר."},
      {s:"n",t:"בקרב הראשון יש שלוש פעולות: דיבור, התקפה, הגנה. תראה מתי הוא מהסס."},
      {end:()=>{ if(typeof startBossWithPartySelect==="function")startBossWithPartySelect("malbin",{scene:"alley"}); }}
    ],
    d_clerk106:[
      {s:"clerk106",t:"קומה מינוס 106. אם באתם להבין משהו, לקחתם קומה לא נכונה."},
      {s:"eilam",t:"אנחנו מחפשים מי אישר למחוק עיניים."},
      {s:"clerk106",t:"אישר? פה לא מאשרים. פה מעבירים הלאה עד שזה נראה כמו החלטה."},
      {s:"dan",t:"אז לאן מעבירים אותנו?"},
      {s:"clerk106",t:"לסוף המסדרון. ואם הוא ממשיך — תדעו שהוא משקר."},
      {end:()=>{ if(typeof flag==="function")flag("met_clerk106"); if(typeof autosave==="function")autosave(); }}
    ],
    d_uniform_intro:[
      {s:"admin",t:"אנחנו לא נגד אמנות. אנחנו נגד דברים שקורים בלי ישיבה."},
      {s:"eilam",t:"אז הבעיה היא לא העין. הבעיה היא שלא ביקשתי."},
      {s:"admin",t:"בדיוק. עכשיו אתה מתחיל להבין."},
      {s:"dan",t:"מדהים. העירייה המציאה דרך להפוך מבט לעבירה."},
      {s:"admin",t:"נפתח הליך יישור."},
      {end:()=>{ if(typeof startBossWithPartySelect==="function")startBossWithPartySelect("uniform",{scene:"cityhall_low"}); }}
    ],
    d_bin_first:[
      {s:"bin1",t:"אתמול ילדה אמרה לי לילה טוב."},
      {s:"eilam",t:"בגלל העין?"},
      {s:"bin1",t:"בגלל שמישהו סוף סוף הסתכל קודם."},
      {s:"dan",t:"אני לא מוכן להתרגש מפח. אני מתרגש מפח."},
      {end:()=>{ if(typeof flag==="function")flag("bin_mem_1"); if(typeof unlockSketchEntry==="function")unlockSketchEntry("bin_first_back"); if(typeof autosave==="function")autosave(); }}
    ],
    d_client_first:[
      {s:"client",t:"אני צריך משהו אישי, אבל לא מדי."},
      {s:"eilam",t:"מה זה אומר?"},
      {s:"client",t:"שירגיש אמיתי, רק בלי שיראו אותי בזה."},
      {s:"dan",t:"כלומר קסם."},
      {s:"client",t:"כן. אבל עד מחר."},
      {end:()=>{ if(typeof qStart==="function")qStart("q_print"); if(typeof flag==="function")flag("client_met"); }}
    ]
  };
  safe(()=>{ if(typeof DIALOGS!=="undefined") Object.assign(DIALOGS,N); });

  /* 3) דיבור בקרב: משפטים פחות מלאכותיים, לפי בוס */
  const bossTalks={
    malbin:[
      {t:'"רגע. למה כל כך דחוף למחוק?"', und:18, reply:'הרולר נעצר לשנייה. לא כי הוא השתכנע — כי שאלת בזמן.'},
      {t:'"זה לא לכלוך. מישהו עמד פה וצייר."', und:16, reply:'סיד — מוחק הצבע מסתכל על הקיר כאילו הוא רואה אותו בפעם הראשונה.'},
      {t:'"אם אתה מוחק, לפחות תסתכל על מה שאתה מוחק."', und:22, reply:'יש סדק בשקט הלבן. עכשיו אפשר לפעול.'}
    ],
    uniform:[
      {t:'"איזה נוהל בדיוק נשבר פה?"', und:18, reply:'הפקיד מחפש סעיף. לוקח לו יותר מדי זמן.'},
      {t:'"אפשר לדבר על המבט במקום על הטופס?"', und:16, reply:'המילה "מבט" לא מופיעה בטופס. זה מערער אותו.'},
      {t:'"לא כל דבר חי צריך אישור מראש."', und:22, reply:'חותמת אחת נסדקת. פקודה שננעלה נפתחת.'}
    ],
    kibbutz_group:[
      {t:'"רציתי שתשאלו, לא שתאשרו אותי."', und:20, reply:'הקבוצה שותקת. לא נעים לה, וזה כבר משהו.'},
      {t:'"אני לא צריך להוכיח שאני שייך כדי ללכת."', und:22, reply:'הצורך באישור יורד. אורי עומד קצת יותר ישר.'},
      {t:'"זה כאב. זה לא אומר שאני חוזר לשם."', und:24, reply:'הזיכרון נשאר, אבל הוא מפסיק להחזיק בהגה.'}
    ],
    fred:[
      {t:'"אני שומע אותך. תוריד ווליום."', und:18, reply:'אפר לא נעלם. הוא רק זז חצי צעד אחורה.'},
      {t:'"אתה מנסה להגן עליי, אבל אתה חונק אותי."', und:22, reply:'משהו בחדר מתאוורר.'}
    ]
  };
  safe(()=>{
    if(typeof BOSSES!=="undefined") Object.keys(bossTalks).forEach(id=>{ if(BOSSES[id]) BOSSES[id].talks=bossTalks[id]; });
  });

})();

window.W12_DATA = {
  meta: {
    titleZh: "Week 12 聽力模擬測驗",
    titleEn: "Short Talks Mock Test",
    total: 13
  },
  sfx: { correct: "sfx/correct.mp3", wrong: "sfx/wrong.mp3" },
  sections: [
    { id: "diff", zh: "② 找不同", en: "Find the Difference", start: 1, count: 2 },
    { id: "catch", zh: "③ Catch the Change", en: "Short Conversations", start: 3, count: 3 },
    { id: "talks", zh: "★ 短談話", en: "Short Talks", start: 6, count: 5 },
    { id: "exit", zh: "出場小測", en: "Exit Quiz", start: 11, count: 3 }
  ],
  gallery: [
    { letter: "A", image: "images/diff_A.webp", zh: "圖片 A", en: "Picture A" },
    { letter: "B", image: "images/diff_B.webp", zh: "圖片 B", en: "Picture B" },
    { letter: "C", image: "images/diff_C.webp", zh: "圖片 C", en: "Picture C" }
  ],
  items: [
    {
      id: "diff1", number: 1, section: "diff", audio: null, showGallery: true,
      question: { zh: "圖片 A 和圖片 B 差在哪裡？", en: "How are picture A and picture B different?" },
      options: [
        { letter: "A", image: "images/skill_time.webp", label: { zh: "時間", en: "The time" } },
        { letter: "B", image: "images/skill_place.webp", label: { zh: "地點", en: "The place" } },
        { letter: "C", image: "images/skill_item.webp", label: { zh: "要帶的東西", en: "What to bring" } }
      ],
      answer: "B",
      explain: { zh: "A 在操場，B 在體育館。兩張都有水壺，時間都是 4:00。", en: "A is on the field; B is in the gym. Both have a water bottle, and both clocks show 4:00." }
    },
    {
      id: "diff2", number: 2, section: "diff", audio: null, showGallery: true,
      question: { zh: "圖片 A 和圖片 C 差在哪裡？", en: "How are picture A and picture C different?" },
      options: [
        { letter: "A", image: "images/skill_time.webp", label: { zh: "時間", en: "The time" } },
        { letter: "B", image: "images/skill_place.webp", label: { zh: "地點", en: "The place" } },
        { letter: "C", image: "images/skill_item.webp", label: { zh: "要帶的東西", en: "What to bring" } }
      ],
      answer: "C",
      explain: { zh: "A 有水壺，C 有毛巾。兩張都在操場，時間都是 4:00。", en: "A has a water bottle; C has a towel. Both are on the field, and both clocks show 4:00." }
    },
    {
      id: "catch1", number: 3, section: "catch", audio: "audio/catch_01.mp3",
      question: { zh: "今天的課幾點開始？", en: "What time does the class start today?" },
      options: [
        { letter: "A", image: "images/catch1_a.webp", label: { zh: "5:00", en: "5:00" } },
        { letter: "B", image: "images/catch1_b.webp", label: { zh: "5:15", en: "5:15" } },
        { letter: "C", image: "images/catch1_c.webp", label: { zh: "5:45", en: "5:45" } }
      ],
      answer: "C",
      explain: { zh: "男生說 Not today. It starts at five forty-five。5:00 是原本的時間；5:15 沒說。", en: "The man says, “Not today. It starts at five forty-five.” 5:00 was the old time; 5:15 is not said." }
    },
    {
      id: "catch2", number: 4, section: "catch", audio: "audio/catch_02.mp3",
      question: { zh: "他們要在哪裡集合？", en: "Where will they meet?" },
      options: [
        { letter: "A", image: "images/catch2_a.webp", label: { zh: "前門", en: "Front gate" } },
        { letter: "B", image: "images/catch2_b.webp", label: { zh: "後門", en: "Back gate" } },
        { letter: "C", image: "images/catch2_c.webp", label: { zh: "主體育館", en: "Main gym" } }
      ],
      answer: "B",
      explain: { zh: "女生說 No. Let's meet at the back gate。前門有聽到，但是被否定了；主體育館沒說。", en: "The woman says, “No. Let's meet at the back gate.” The front gate is mentioned but rejected; the main gym is not said." }
    },
    {
      id: "catch3", number: 5, section: "catch", audio: "audio/catch_03.mp3",
      question: { zh: "他們這週哪幾天練習？", en: "Which days do they practice this week?" },
      options: [
        { letter: "A", image: "images/catch3_a.webp", label: { zh: "星期二和星期四", en: "Tue and Thu" } },
        { letter: "B", image: "images/catch3_b.webp", label: { zh: "星期二和星期五", en: "Tue and Fri" } },
        { letter: "C", image: "images/catch3_c.webp", label: { zh: "星期四和星期五", en: "Thu and Fri" } }
      ],
      answer: "B",
      explain: { zh: "星期二不變，星期四的練習改到星期五。所以這週是星期二和星期五。", en: "Tuesday stays the same, but Thursday practice moved to Friday. So this week is Tuesday and Friday." }
    },
    {
      id: "p1", number: 6, section: "talks", audio: "audio/practice_01.mp3",
      question: { zh: "球員應該在哪裡集合？", en: "Where should the players meet?" },
      options: [
        { letter: "A", image: "images/p1_a.webp", label: null },
        { letter: "B", image: "images/p1_b.webp", label: null },
        { letter: "C", image: "images/p1_c.webp", label: null }
      ],
      alt: { A: { zh: "在體育館", en: "In the gym" }, B: { zh: "在足球場", en: "On the soccer field" }, C: { zh: "在游泳池", en: "At the swimming pool" } },
      answer: "B",
      explain: { zh: "隊長說 Practice is not in the gym today，請到 soccer field 集合。體育館有聽到，但是被 not 掉了。", en: "The captain says practice is not in the gym, and asks them to meet on the soccer field. The gym is heard but cancelled." }
    },
    {
      id: "p2", number: 7, section: "talks", audio: "audio/practice_02.mp3",
      question: { zh: "球員應該先做什麼？", en: "What should the players do first?" },
      options: [
        { letter: "A", image: "images/p2_a.webp", label: null },
        { letter: "B", image: "images/p2_b.webp", label: null },
        { letter: "C", image: "images/p2_c.webp", label: null }
      ],
      alt: { A: { zh: "伸展手臂和腿", en: "Stretch their arms and legs" }, B: { zh: "繞球場慢跑", en: "Jog around the court" }, C: { zh: "喝水", en: "Drink some water" } },
      answer: "A",
      explain: { zh: "First 是伸展手臂和腿。慢跑是 Next，喝水是 Last。", en: "First they stretch their arms and legs. Jogging is Next; drinking water is Last." }
    },
    {
      id: "p3", number: 8, section: "talks", audio: "audio/practice_03.mp3",
      question: { zh: "夜間路跑現在是什麼時候？", en: "When is the night run now?" },
      options: [
        { letter: "A", image: "images/p3_a.webp", label: { zh: "星期五晚上 6:30", en: "Friday at 6:30 p.m." } },
        { letter: "B", image: "images/p3_b.webp", label: { zh: "星期六晚上 6:13", en: "Saturday at 6:13 p.m." } },
        { letter: "C", image: "images/p3_c.webp", label: { zh: "星期六晚上 6:30", en: "Saturday at 6:30 p.m." } }
      ],
      answer: "C",
      explain: { zh: "不是星期五，改到 Saturday at six thirty p.m.。6:13 是把 thirty 聽成 thirteen。", en: "It is not on Friday. It will be on Saturday at six thirty p.m. 6:13 mixes up thirty and thirteen." }
    },
    {
      id: "p4", number: 9, section: "talks", audio: "audio/practice_04.mp3",
      question: { zh: "球員應該帶什麼？", en: "What should the players bring?" },
      options: [
        { letter: "A", image: "images/p4_a.webp", label: null },
        { letter: "B", image: "images/p4_b.webp", label: null },
        { letter: "C", image: "images/p4_c.webp", label: null }
      ],
      alt: { A: { zh: "球衣和毛巾", en: "A jersey and a towel" }, B: { zh: "午餐", en: "Lunch" }, C: { zh: "一顆籃球", en: "A basketball" } },
      answer: "A",
      explain: { zh: "請帶 jersey and a small towel。有聽到 lunch，但說了 you do not need to bring lunch。籃球沒說。", en: "Bring a jersey and a small towel. Lunch is heard, but they do not need to bring it. A basketball is not mentioned." }
    },
    {
      id: "p5", number: 10, section: "talks", audio: "audio/practice_05.mp3",
      question: { zh: "Kevin 會先去哪裡？", en: "Where will Kevin go first?" },
      options: [
        { letter: "A", image: "images/p5_a.webp", label: null },
        { letter: "B", image: "images/p5_b.webp", label: null },
        { letter: "C", image: "images/p5_c.webp", label: null }
      ],
      alt: { A: { zh: "去健康中心", en: "To the school clinic" }, B: { zh: "去宿舍", en: "To the dorm" }, C: { zh: "去球場", en: "To the court" } },
      answer: "A",
      explain: { zh: "他會先去 school clinic。宿舍是 After that 才去的；球場是他今晚不會去的地方。", en: "He will go to the school clinic first. The dorm is after that. He will not be on the court tonight." }
    },
    {
      id: "e1", number: 11, section: "exit", audio: "audio/exitquiz_01.mp3",
      question: { zh: "今天的練習在哪裡？", en: "Where is practice today?" },
      options: [
        { letter: "A", image: "images/e1_a.webp", label: { zh: "1 號球場", en: "Court 1" } },
        { letter: "B", image: "images/e1_b.webp", label: { zh: "2 號球場", en: "Court 2" } },
        { letter: "C", image: "images/e1_c.webp", label: { zh: "操場", en: "The field" } }
      ],
      answer: "A",
      explain: { zh: "請到 Court 1, not Court 2。2 號球場有聽到但被 not 否定；操場沒說。", en: "Come to Court 1, not Court 2. Court 2 is heard but cancelled. The field is not said." }
    },
    {
      id: "e2", number: 12, section: "exit", audio: "audio/exitquiz_02.mp3",
      question: { zh: "隊友應該帶什麼？", en: "What should the teammate bring?" },
      options: [
        { letter: "A", image: "images/e2_a.webp", label: { zh: "網球", en: "Tennis balls" } },
        { letter: "B", image: "images/e2_b.webp", label: { zh: "12 個角錐", en: "12 cones" } },
        { letter: "C", image: "images/e2_c.webp", label: { zh: "20 個角錐", en: "20 cones" } }
      ],
      answer: "B",
      explain: { zh: "請帶 twelve cones。網球是她現在找到的，不是要帶的；20 是把 twelve 聽成 twenty。", en: "Please bring twelve cones. Tennis balls are what she found, not what to bring. 20 mixes up twelve and twenty." }
    },
    {
      id: "e3", number: 13, section: "exit", audio: "audio/exitquiz_03.mp3",
      question: { zh: "他們今天要跑幾圈？", en: "How many laps will they run today?" },
      options: [
        { letter: "A", image: "images/e3_a.webp", label: { zh: "8 圈", en: "8 laps" } },
        { letter: "B", image: "images/e3_b.webp", label: { zh: "18 圈", en: "18 laps" } },
        { letter: "C", image: "images/e3_c.webp", label: { zh: "80 圈", en: "80 laps" } }
      ],
      answer: "B",
      explain: { zh: "教練改了，今天跑 eighteen laps。8 是改之前的圈數；80 是把 eighteen 聽成 eighty。", en: "Coach changed it to eighteen laps. 8 was the old number; 80 mixes up eighteen and eighty." }
    }
  ]
};

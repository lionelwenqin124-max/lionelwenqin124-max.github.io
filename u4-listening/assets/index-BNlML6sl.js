(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const r of a)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&i(o)}).observe(document,{childList:!0,subtree:!0});function s(a){const r={};return a.integrity&&(r.integrity=a.integrity),a.referrerPolicy&&(r.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?r.credentials="include":a.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function i(a){if(a.ep)return;a.ep=!0;const r=s(a);fetch(a.href,r)}})();const W=[{id:"p1-01",part:1,audio:"audio/p1-01.mp3",prompt:null,question:"Choose the best reply.",options:["Yes, I already saw the waiter.","Sure. I'd love something sweet.","The dessert is on the left side.","I like the colors on the menu."],answer:1,transcript:"Woman: Would you like to see the dessert menu?",explainZh:"店員問你要不要看甜點菜單。最自然的回答是接受，並表示想吃甜的。陷阱：A 重複 saw，C 重複 dessert，D 重複 menu，但都不是在回答這個邀請。",explainVi:"Nhân viên hỏi bạn có muốn xem thực đơn món tráng miệng không. Câu trả lời tự nhiên nhất là đồng ý và nói muốn ăn đồ ngọt. Bẫy: A lặp lại saw, C lặp lại dessert, D lặp lại menu, nhưng không phải câu trả lời cho lời mời này."},{id:"p1-02",part:1,audio:"audio/p1-02.mp3",prompt:null,question:"Choose the best reply.",options:["The order is ready at the front counter.","We need a table for two, please.","Could we have a few more minutes, please?","Yes, there are sixty minutes in an hour."],answer:2,transcript:"Man: Are you ready to order, or do you need a few more minutes?",explainZh:"服務生問你們準備好點餐了嗎，還是需要再幾分鐘。最自然的回答是請再給幾分鐘。陷阱：A 重複 order / ready，D 重複 minutes，但意思不對。",explainVi:"Nhân viên hỏi các bạn đã sẵn sàng gọi món chưa, hay cần thêm vài phút. Câu trả lời tự nhiên nhất là xin thêm vài phút. Bẫy: A lặp lại order / ready, D lặp lại minutes, nhưng ý không đúng."},{id:"p1-03",part:1,audio:"audio/p1-03.mp3",prompt:null,question:"Choose the best reply.",options:["I'd like it medium, please.","I cooked dinner at home last night.","The steak looks very expensive.","I like watching cooking shows."],answer:0,transcript:"Woman: How would you like your steak cooked?",explainZh:"這是在問牛排要幾分熟。正確回答是 medium（五分熟）。陷阱：B 和 D 重複 cooked / cooking，C 重複 steak，但都沒有回答熟度。",explainVi:"Câu hỏi về độ chín của bít tết. Câu trả lời đúng là medium. Bẫy: B và D lặp lại cooked / cooking, C lặp lại steak, nhưng không trả lời độ chín."},{id:"p1-04",part:1,audio:"audio/p1-04.mp3",prompt:null,question:"Choose the best reply.",options:["The bill is next to the water glasses.","Let's split it. I can pay half.","I got a new wallet yesterday.","This time the café closes early."],answer:1,transcript:"Man: Should we split the bill, or will you get it this time?",explainZh:"朋友問要不要一起分帳，還是這次由你請客。最自然的回答是同意分帳、各付一半。陷阱：A 重複 bill，C 重複 got，D 重複 this time。",explainVi:"Bạn hỏi có chia hóa đơn không, hay lần này bạn trả. Câu trả lời tự nhiên nhất là đồng ý chia và mỗi người trả một nửa. Bẫy: A lặp lại bill, C lặp lại got, D lặp lại this time."},{id:"p1-05",part:1,audio:"audio/p1-05.mp3",prompt:null,question:"Choose the best reply.",options:["Coffee is usually hot or cold.","Sure. What time should we meet?","I finished my homework already.","After studying, I always feel tired."],answer:1,transcript:"Woman: Do you want to get coffee after we finish studying?",explainZh:"這是邀約：讀完書後要不要去喝咖啡。正確回答是接受，並問幾點見面。陷阱：A 重複 coffee，C 重複 finished，D 重複 after / studying。",explainVi:"Đây là lời mời: học xong có muốn đi uống cà phê không. Câu trả lời đúng là nhận lời và hỏi gặp lúc mấy giờ. Bẫy: A lặp lại coffee, C lặp lại finished, D lặp lại after / studying."},{id:"p2-01",part:2,audio:"audio/p2-01.mp3",prompt:"What will they probably order?",question:"What will they probably order?",options:["The pasta","The grilled fish","The chocolate cake to share","Nothing, because they are leaving"],answer:2,transcript:`Man: Are you getting the pasta or the grilled fish tonight?
Woman: I was going to get the pasta, but I'm actually pretty full. Let's just split the chocolate cake.
Man: Good idea. I'm full too.`,explainZh:"女生一開始說本來想點義大利麵，但她改口了：她已經很飽，所以改成兩人分巧克力蛋糕。陷阱是聽到第一個選擇 pasta，就以為他們會點義大利麵。",explainVi:"Lúc đầu cô ấy nói định gọi mì Ý, nhưng rồi đổi ý: cô ấy đã no, nên hai người sẽ chia bánh chocolate. Bẫy là nghe lựa chọn đầu tiên pasta rồi nghĩ họ sẽ gọi mì Ý."},{id:"p2-02",part:2,audio:"audio/p2-02.mp3",prompt:"When will they meet at the café?",question:"When will they meet at the café?",options:["Before the movie","During the movie","After the movie, around nine","At nine in the morning"],answer:2,transcript:`Woman: When should we meet at the café? Before the movie, or after it ends?
Man: Before the movie, the café is always crowded. Let's meet after the movie, around nine.
Woman: Okay. I'll see you at nine, then.`,explainZh:"女生先提到 before the movie，但男生說電影開始前咖啡店很擠，所以改成電影結束後、大約九點見面。陷阱：聽到 before 或 nine，就可能選錯成早上九點。",explainVi:"Cô ấy nhắc before the movie trước, nhưng anh ấy nói trước phim quán đông, nên họ đổi sang gặp sau phim, khoảng chín giờ. Bẫy: nghe before hoặc nine rồi chọn nhầm chín giờ sáng."},{id:"p2-03",part:2,audio:"audio/p2-03.mp3",prompt:"What will the man order?",question:"What will the man order?",options:["Strawberry cheesecake","Apple pie","Mango pudding","Nothing tonight"],answer:2,transcript:`Man: Hi, I'd like the strawberry cheesecake, please.
Woman: I'm sorry, we're out of cheesecake tonight. We still have apple pie and mango pudding.
Man: Oh. Then I'll have the mango pudding.`,explainZh:"男生先點草莓起司蛋糕，但店裡賣完了。他最後改點芒果布丁。陷阱：第一個點的是 cheesecake；apple pie 有被提到，但他沒有選。",explainVi:"Anh ấy gọi bánh phô mai dâu trước, nhưng quán đã hết. Cuối cùng anh ấy đổi sang pudding xoài. Bẫy: món gọi đầu tiên là cheesecake; apple pie được nhắc tới nhưng anh ấy không chọn."},{id:"p2-04",part:2,audio:"audio/p2-04.mp3",prompt:"What will the woman order?",question:"What will the woman order?",options:["A large pizza","A small salad","Tomato soup","A slice of cake"],answer:2,transcript:`Woman: Do you want to share a large pizza?
Man: I thought I did, but I'm not that hungry. I'll just get a small salad.
Woman: Okay. Then I won't order the large pizza either. I'll get the tomato soup.`,explainZh:"女生原本提議一起分大披薩，但男生改點小沙拉。女生也跟著改口，最後點番茄湯。陷阱：salad 是男生的餐點，不是女生的。",explainVi:"Cô ấy đề nghị chia pizza lớn, nhưng anh ấy đổi sang salad nhỏ. Cô ấy cũng đổi ý và cuối cùng gọi súp cà chua. Bẫy: salad là món của người nam, không phải của người nữ."},{id:"p2-05",part:2,audio:"audio/p2-05.mp3",prompt:"Why does the woman choose the curry?",question:"Why does the woman choose the curry?",options:["The chicken costs too much.","She wants to eat less meat.","The curry is today's special.","The waiter recommended the chicken."],answer:1,transcript:`Man: Today's special is roast chicken for twelve dollars.
Woman: That sounds tasty, but I'm trying to eat less meat this month. Do you have a vegetable curry?
Man: Yes. The vegetable curry is ten dollars.
Woman: Great. I'll take the curry, please.`,explainZh:"女生說烤雞聽起來好吃，但她這個月想少吃肉，所以改點蔬菜咖哩。陷阱：對話有提到價格和今日特餐，但她改點的原因是少吃肉，不是因為比較便宜。",explainVi:"Cô ấy nói gà nướng nghe ngon, nhưng tháng này cô ấy muốn ăn ít thịt hơn, nên đổi sang cà ri rau. Bẫy: hội thoại có nhắc giá và món đặc biệt, nhưng lý do đổi món là ăn ít thịt, không phải vì rẻ hơn."},{id:"p2-06",part:2,audio:"audio/p2-06.mp3",prompt:"What will they have after dinner?",question:"What will they have after dinner?",options:["Ice cream","Chocolate cake","Tea","Coffee"],answer:2,transcript:`Woman: After we finish dinner, do you want some ice cream?
Man: I wanted ice cream, but I ate too much. Maybe we could just have tea.
Woman: Good idea. I'll have tea too.`,explainZh:"女生先提議飯後吃冰淇淋，但男生說吃太飽了，改喝茶。女生也同意喝茶。陷阱：ice cream 是第一個提議，後來被改掉了。",explainVi:"Cô ấy đề nghị ăn kem sau bữa tối, nhưng anh ấy nói đã ăn quá no nên đổi sang trà. Cô ấy cũng đồng ý uống trà. Bẫy: ice cream là đề nghị đầu tiên, sau đó bị đổi."},{id:"p3-01",part:3,audio:"audio/p3-talk1.mp3",prompt:"What is the speaker mainly talking about?",question:"What is the speaker mainly talking about?",options:["The café will close at three o'clock.","A dessert special with a lower price before three.","Vanilla ice cream is free with any drink.","The apple tart is sold out today."],answer:1,transcript:"Woman: Good afternoon, everyone. Today's café special is a warm apple tart with vanilla ice cream. The special costs six dollars, but only if you order it before three o'clock. After three, the apple tart is eight dollars. Enjoy your dessert!",explainZh:"這段廣播的重點是今日甜點特餐：蘋果塔加香草冰淇淋。三點前點只要六美元，三點後是八美元。陷阱：three o'clock 是價格條件，不是打烊時間。",explainVi:"Thông báo này nói về món tráng miệng đặc biệt hôm nay: bánh táo ấm với kem vani. Gọi trước ba giờ chỉ sáu đô la, sau ba giờ là tám đô la. Bẫy: three o'clock là điều kiện giá, không phải giờ đóng cửa."},{id:"p3-02",part:3,audio:"audio/p3-talk1.mp3",prompt:"A student orders the apple tart at two thirty. How much does it cost?",question:"A student orders the apple tart at two thirty. How much does it cost?",options:["Eight dollars","Three dollars","Six dollars","Two dollars"],answer:2,transcript:"Woman: Good afternoon, everyone. Today's café special is a warm apple tart with vanilla ice cream. The special costs six dollars, but only if you order it before three o'clock. After three, the apple tart is eight dollars. Enjoy your dessert!",explainZh:"兩點半是在三點之前，所以特價是六美元。陷阱：eight dollars 是三點以後的價格；three 和 two 是時間，不是價錢。",explainVi:"Hai giờ rưỡi là trước ba giờ, nên giá đặc biệt là sáu đô la. Bẫy: eight dollars là giá sau ba giờ; three và two là thời gian, không phải giá tiền."},{id:"p3-03",part:3,audio:"audio/p3-talk2.mp3",prompt:"What is the main message of this announcement?",question:"What is the main message of this announcement?",options:["The restaurant is closed for the rest of the night.","Guests should order dessert before nine thirty tonight.","The private party has been cancelled.","The kitchen will stop serving drinks at nine thirty."],answer:1,transcript:"Man: Attention, guests. Our kitchen will stop taking dessert orders at nine thirty tonight, because we are preparing for a private party. If you want cake or pudding, please order before nine thirty. Drinks will still be available until ten. Thank you.",explainZh:"公告的重點是：今晚九點半後不再接受甜點訂單，想吃蛋糕或布丁要在九點半前點。陷阱：飲料供應到十點，餐廳並沒有整晚休息。",explainVi:"Thông báo chính là: sau chín giờ rưỡi tối nay bếp không nhận gọi món tráng miệng nữa, muốn bánh hoặc pudding thì phải gọi trước chín giờ rưỡi. Bẫy: đồ uống vẫn phục vụ đến mười giờ, nhà hàng không đóng cửa cả đêm."},{id:"p3-04",part:3,audio:"audio/p3-talk2.mp3",prompt:"Why will the kitchen stop taking dessert orders at nine thirty?",question:"Why will the kitchen stop taking dessert orders at nine thirty?",options:["All the cakes and puddings are sold out.","The staff are preparing for a private party.","Guests asked for drinks only.","The restaurant closes at nine thirty."],answer:1,transcript:"Man: Attention, guests. Our kitchen will stop taking dessert orders at nine thirty tonight, because we are preparing for a private party. If you want cake or pudding, please order before nine thirty. Drinks will still be available until ten. Thank you.",explainZh:"原因很清楚：because we are preparing for a private party。陷阱：公告沒有說甜點賣完，也沒有說九點半打烊；飲料還會供應到十點。",explainVi:"Lý do rất rõ: because we are preparing for a private party. Bẫy: thông báo không nói hết món tráng miệng, cũng không nói đóng cửa lúc chín giờ rưỡi; đồ uống vẫn phục vụ đến mười giờ."}],S={1:{en:"Part 1 · Best Response",zh:"第一部份 · 應答問題",vi:"Phần 1 · Chọn câu trả lời phù hợp",seconds:15},2:{en:"Part 2 · Short Dialogues",zh:"第二部份 · 簡短對話",vi:"Phần 2 · Hội thoại ngắn",seconds:20},3:{en:"Part 3 · Short Talks",zh:"第三部份 · 簡短獨白",vi:"Phần 3 · Bài nói ngắn",seconds:20}};let p,T=localStorage.getItem("u4-muted")==="1";function B(){if(!p){const t=window.AudioContext||window.webkitAudioContext;p=new t}return p.state==="suspended"&&p.resume().catch(()=>{}),p}function v(){return T}function P(t){T=t,localStorage.setItem("u4-muted",t?"1":"0")}function N(){try{B()}catch{}}function d({freq:t,dur:n,type:s="sine",gain:i=.08,delay:a=0}){if(T)return;const r=B(),o=r.createOscillator(),c=r.createGain();o.type=s,o.frequency.value=t,c.gain.value=1e-4,o.connect(c),c.connect(r.destination);const u=r.currentTime+a;c.gain.exponentialRampToValueAtTime(i,u+.02),c.gain.exponentialRampToValueAtTime(1e-4,u+n),o.start(u),o.stop(u+n+.02)}function V(){d({freq:523.25,dur:.12,gain:.07}),d({freq:659.25,dur:.12,delay:.1,gain:.07}),d({freq:783.99,dur:.18,delay:.2,gain:.08})}function D(){d({freq:220,dur:.16,type:"triangle",gain:.06}),d({freq:174.61,dur:.2,type:"triangle",delay:.12,gain:.05})}function H(){[523.25,659.25,783.99,1046.5].forEach((t,n)=>{d({freq:t,dur:.16,delay:n*.11,gain:.07})})}function w(){d({freq:640,dur:.06,gain:.04})}const m=document.getElementById("app"),k=["A","B","C","D"],e={screen:"home",mode:null,queue:[],index:0,selected:null,answered:!1,score:0,streak:0,bestStreak:0,speed:1,answers:[],startedAt:null,timerId:null,remain:0,audio:null,playing:!1,unlocked:!1};function z(t){const n=[...t];for(let s=n.length-1;s>0;s-=1){const i=Math.floor(Math.random()*(s+1));[n[s],n[i]]=[n[i],n[s]]}return n}function Z(){return[1,2,3].map(n=>z(W.filter(s=>s.part===n))).flat()}function q(){return e.queue[e.index]}function l(){e.timerId&&(clearInterval(e.timerId),e.timerId=null)}function h(){e.audio&&(e.audio.pause(),e.audio.src="",e.audio=null),e.playing=!1}async function g(){if(N(),e.unlocked)return;const t=new Audio("./audio/p1-01.mp3");t.preload="auto",t.muted=!0;try{await t.play(),t.pause(),t.currentTime=0}catch{}t.muted=!1,e.unlocked=!0}function x(t,{once:n=!1}={}){return new Promise(s=>{h();const i=new Audio(t);i.playbackRate=e.mode==="practice"?e.speed:1,i.preload="auto",e.audio=i,e.playing=!0;const a=()=>{e.audio===i&&(e.playing=!1,e.audio=null),s()};i.addEventListener("ended",a,{once:!0}),i.addEventListener("error",a,{once:!0}),i.play().catch(a),n&&(i.dataset.once="1")})}function O(){const t=document.createElement("div");t.className="burst";const n=["#c45c26","#e0a100","#1f8a5b","#f0b27a","#d4534a"];for(let s=0;s<18;s+=1){const i=document.createElement("i"),a=Math.PI*2*s/18;i.style.background=n[s%n.length],i.style.setProperty("--dx",`${Math.cos(a)*120}px`),i.style.setProperty("--dy",`${Math.sin(a)*120-40}px`),t.appendChild(i)}document.body.appendChild(t),setTimeout(()=>t.remove(),850)}function y(){return`<button class="icon-btn" id="muteBtn" aria-label="Mute sound effects">${v()?"🔇":"🔊"}</button>`}function f(){const t=document.getElementById("muteBtn");t&&t.addEventListener("click",()=>{P(!v()),t.textContent=v()?"🔇":"🔊"})}function b(){l(),h(),e.screen="home",m.innerHTML=`
    <header class="topbar">
      <div class="brand">
        <div class="logo">U4</div>
        <div>
          <h1>StartUp 3</h1>
          <p>Unit 4 Listening</p>
        </div>
      </div>
      ${y()}
    </header>
    <section class="hero">
      <div class="kicker">
        <span class="pill">GEPT Elementary 全民英檢初級</span>
        <span class="pill">TOEIC Bridge 多益初級</span>
      </div>
      <h2>Unit 4 Listening: Practice & Challenge</h2>
      <span class="zh">第四單元聽力：練習與挑戰</span>
      <span class="vi">Unit 4 Nghe: Luyện tập và Thử thách</span>
      <p class="hint" style="margin-top:12px;font-weight:700;line-height:1.5">
        Dining out, ordering food, invitations, and desserts.<br />
        外出用餐、點餐、邀約與甜點。時間子句 when / before / after。<br />
        Ăn ngoài, gọi món, lời mời và món tráng miệng. Mệnh đề thời gian when / before / after.
      </p>
    </section>
    <section class="mode-grid">
      <button class="mode-card practice" id="practiceBtn">
        <div class="emoji">🎧</div>
        <h3>Practice Mode</h3>
        <span class="zh">練習模式</span>
        <span class="vi">Luyện tập</span>
        <p>Replay audio, change speed, then see the transcript and a Chinese + Vietnamese explanation.<br />可重聽、調整速度，作答後顯示逐字稿與中越說明。</p>
      </button>
      <button class="mode-card challenge" id="challengeBtn">
        <div class="emoji">⏱️</div>
        <h3>Challenge Mode</h3>
        <span class="zh">挑戰模式 · 模擬測驗</span>
        <span class="vi">Thử thách / bài kiểm tra</span>
        <p>Audio plays once. No transcript during the test. Finish with a score card you can screenshot.<br />音檔只播一次，測驗中不顯示逐字稿，結束後可截圖成績卡。</p>
      </button>
    </section>
  `,f(),document.getElementById("practiceBtn").addEventListener("click",async()=>{w(),await g(),C("practice")}),document.getElementById("challengeBtn").addEventListener("click",async()=>{w(),await g(),A()})}function C(t){e.mode=t,e.queue=Z(),e.index=0,e.score=0,e.streak=0,e.bestStreak=0,e.answers=[],e.startedAt=new Date,E()}function A(){l(),h(),m.innerHTML=`
    <header class="topbar">
      <button class="ghost-btn" id="backHome">← Home</button>
      ${y()}
    </header>
    <section class="panel">
      <div class="part-label">Challenge Mode · 挑戰模式 · Thử thách</div>
      <h2 style="margin:8px 0">Ready for the practice test?</h2>
      <p class="explain">15 questions. Each clip plays automatically one time. You cannot replay, and the transcript stays hidden until the end.</p>
      <p class="explain">共 15 題。每段音檔自動播放一次，不能重聽，測驗中不顯示逐字稿。</p>
      <p class="explain">15 câu. Mỗi đoạn nghe tự phát một lần. Không nghe lại, và không hiện lời thoại trong lúc làm bài.</p>
      <p class="explain">Part 1: 15 seconds · Part 2 and Part 3: 20 seconds.</p>
      <div class="nav-row">
        <button class="primary-btn" id="startChallenge">Start Challenge · 開始挑戰 · Bắt đầu</button>
      </div>
    </section>
  `,f(),document.getElementById("backHome").addEventListener("click",b),document.getElementById("startChallenge").addEventListener("click",async()=>{w(),await g(),C("challenge")})}function R(){const t=(e.index+1)/e.queue.length*100;return`
    <div class="progress-wrap">
      <div class="progress-meta">
        <span>${e.index+1} / ${e.queue.length}</span>
        <span>${e.mode==="practice"?`Streak ${e.streak} · 連對 ${e.streak} · Chuỗi ${e.streak}`:"Challenge · 挑戰 · Thử thách"}</span>
      </div>
      <div class="progress"><span style="width:${t}%"></span></div>
    </div>
  `}function j(t,n){const i=2*Math.PI*30,a=i*(1-t/n);return`
    <div class="timer ${t<=5?"urgent":""}" id="timerBox">
      <svg width="74" height="74" viewBox="0 0 74 74">
        <circle cx="37" cy="37" r="30" fill="none" stroke="#f3e4d4" stroke-width="7"></circle>
        <circle cx="37" cy="37" r="30" fill="none" stroke="#c45c26" stroke-width="7"
          stroke-dasharray="${i}" stroke-dashoffset="${a}" stroke-linecap="round"></circle>
      </svg>
      <strong id="timerNum">${t}</strong>
    </div>
  `}function E(){l(),h(),e.screen="quiz",e.selected=null,e.answered=!1;const t=q(),n=S[t.part],s=t.part!==1;m.innerHTML=`
    <header class="topbar">
      <button class="ghost-btn" id="quitBtn">← Home</button>
      ${y()}
    </header>
    ${R()}
    <section class="panel" id="quizPanel">
      <div class="part-label">${n.en}</div>
      <div class="part-sub">${n.zh} · ${n.vi}</div>
      ${e.mode==="challenge"?`<div class="timer-wrap">
              <div class="challenge-note" id="challengeNote">Listening… · 聆聽中 · Đang nghe<br />Audio plays once · 只播一次 · Chỉ phát một lần</div>
              ${j(n.seconds,n.seconds)}
            </div>`:`<div class="audio-row">
              <button class="play-btn" id="playBtn">▶ Play · 播放 · Phát</button>
              <div class="speed-group">
                <button class="speed-btn ${e.speed===.85?"active":""}" data-speed="0.85">0.85x</button>
                <button class="speed-btn ${e.speed===1?"active":""}" data-speed="1">1.0x</button>
              </div>
            </div>`}
      ${s?`<p class="question-text">${t.question}</p>`:'<p class="question-text">Listen and choose the best reply.<br /><span class="part-sub">聽完後選出最自然的回答。 · Nghe rồi chọn câu trả lời tự nhiên nhất.</span></p>'}
      <div class="choices" id="choices">
        ${t.options.map((i,a)=>`
          <button class="choice" data-index="${a}">
            <span class="letter">${k[a]}</span>
            <span>${i}</span>
          </button>`).join("")}
      </div>
      <div id="after"></div>
    </section>
  `,f(),document.getElementById("quitBtn").addEventListener("click",()=>{l(),h(),b()}),document.querySelectorAll(".choice").forEach(i=>{i.addEventListener("click",()=>L(Number(i.dataset.index)))}),e.mode==="practice"?(document.getElementById("playBtn").addEventListener("click",async()=>{await g(),x(`./${t.audio}`)}),document.querySelectorAll(".speed-btn").forEach(i=>{i.addEventListener("click",()=>{e.speed=Number(i.dataset.speed),document.querySelectorAll(".speed-btn").forEach(a=>{a.classList.toggle("active",Number(a.dataset.speed)===e.speed)}),e.audio&&(e.audio.playbackRate=e.speed)})}),x(`./${t.audio}`)):G(t,n.seconds)}async function G(t,n){if(e.remain=n,await x(`./${t.audio}`,{once:!0}),e.answered||e.screen!=="quiz")return;const s=document.getElementById("challengeNote");s&&(s.innerHTML="Choose an answer · 請作答 · Hãy chọn đáp án<br />Timer is running · 開始倒數 · Đồng hồ đang chạy"),U(n)}function U(t){l(),e.remain=t,$(t),e.timerId=setInterval(()=>{e.remain-=1,$(t),e.remain<=0&&(l(),e.answered||L(null))},1e3)}function $(t){const n=document.getElementById("timerBox"),s=document.getElementById("timerNum");if(!n||!s)return;s.textContent=String(Math.max(0,e.remain)),n.classList.toggle("urgent",e.remain<=5);const i=n.querySelectorAll("circle")[1];if(i){const a=2*Math.PI*30;i.setAttribute("stroke-dashoffset",String(a*(1-Math.max(0,e.remain)/t)))}}function L(t){var i;if(e.answered)return;const n=q();e.answered=!0,e.selected=t,l();const s=t===n.answer;s?(e.score+=1,e.streak+=1,e.bestStreak=Math.max(e.bestStreak,e.streak)):e.streak=0,e.answers.push({id:n.id,selected:t,correct:s,question:n}),document.querySelectorAll(".choice").forEach(a=>{a.disabled=!0;const r=Number(a.dataset.index);e.mode==="practice"?(r===n.answer&&a.classList.add("correct"),r===t&&!s&&a.classList.add("wrong")):r===t&&a.classList.add(s?"correct":"wrong")}),e.mode==="practice"?(s?(V(),O()):(D(),(i=document.getElementById("quizPanel"))==null||i.classList.add("shake")),F(n,s)):setTimeout(M,450)}function F(t,n){const s=document.getElementById("after");s.innerHTML=`
    <div class="feedback ${n?"ok":"bad"}">
      <h3>${n?"Correct! · 答對了！ · Đúng rồi!":"Not quite · 再看一次 · Chưa đúng"}</h3>
      <div class="transcript">${t.transcript}</div>
      <p class="explain">${t.explainZh}</p>
      <p class="explain">${t.explainVi}</p>
    </div>
    <div class="nav-row">
      <button class="primary-btn" id="nextBtn">${e.index===e.queue.length-1?"See results · 看成績 · Xem kết quả":"Next · 下一題 · Câu tiếp"}</button>
    </div>
  `,document.getElementById("nextBtn").addEventListener("click",M)}function M(){if(e.index>=e.queue.length-1){Y();return}e.index+=1,E()}function I(t){return t===15?5:t>=13?4:t>=10?3:t>=7?2:1}function Y(){l(),h(),e.screen="results";const t=e.queue.length,n=Math.round(e.score/t*100),s="★".repeat(I(e.score))+"☆".repeat(5-I(e.score)),i=e.startedAt.toLocaleString(),a=e.answers.filter(r=>!r.correct);H(),m.innerHTML=`
    <header class="topbar">
      <button class="ghost-btn" id="homeAgain">← Home</button>
      ${y()}
    </header>
    <section class="result-card" id="scoreCard">
      <div class="part-label">${e.mode==="challenge"?"Challenge Mode":"Practice Mode"}</div>
      <div class="part-sub">${e.mode==="challenge"?"挑戰模式 · Thử thách":"練習模式 · Luyện tập"}</div>
      <div class="stars">${s}</div>
      <div class="score-big">${e.score} / ${t}</div>
      <p class="explain">${n}% · ${i}</p>
      <p class="explain">StartUp 3 · Unit 4 Listening</p>
      <p class="explain">Best streak · 最佳連對 · Chuỗi đúng nhất: ${e.bestStreak}</p>
    </section>
    <section class="review">
      <details ${a.length?"open":""}>
        <summary>Review Mistakes · 檢討錯題 · Xem lại câu sai (${a.length})</summary>
        ${a.length===0?'<p class="explain">Perfect! No mistakes. · 全部答對！ · Không sai câu nào!</p>':a.map(r=>{const o=r.question,c=r.selected==null?"No answer · 未作答 · Không trả lời":`${k[r.selected]}. ${o.options[r.selected]}`;return`
                    <details>
                      <summary>${o.id.toUpperCase()} · ${o.question}</summary>
                      <p class="explain">Your answer · 你的答案 · Bạn chọn: ${c}</p>
                      <p class="explain">Correct · 正解 · Đáp án: ${k[o.answer]}. ${o.options[o.answer]}</p>
                      <div class="transcript">${o.transcript}</div>
                      <p class="explain">${o.explainZh}</p>
                      <p class="explain">${o.explainVi}</p>
                    </details>
                  `}).join("")}
      </details>
    </section>
    <div class="nav-row">
      <button class="primary-btn" id="retryBtn">Try again · 再做一次 · Làm lại</button>
    </div>
  `,f(),document.getElementById("homeAgain").addEventListener("click",b),document.getElementById("retryBtn").addEventListener("click",()=>{e.mode==="challenge"?A():C("practice")})}b();

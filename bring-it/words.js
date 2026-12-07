// ===== Bring It! word bank — EDIT HERE =====
// SECTIONS = what Lionel can tick before playing. Each section has a month label ("Month 1", "Month 2", ...).
// Only Month 1 is on record so far (阿傑's school passport page: family words, school things, tableware/stationery).
// To add Month 2: copy a section, set month:'Month 2', list its word keys, and add any new words to WORDS below.
//
// WORDS fields:
//   en   = English shown first        zh = Chinese (hidden until revealed)
//   emoji = fallback picture           coco = labels the camera's object model can spot (empty = tutor ✓ button)
//   say  = what the voice says when the round starts (Iris clip key in voice.json, else device voice)
//   yes  = what the voice says on success
window.SECTIONS = [
  { id: 'm1-family', month: 'Month 1', title: 'Family',        icon: '👨‍👩‍👧‍👦', words: ['father','mother','brother','sister','grandpa','grandma'] },
  { id: 'm1-school', month: 'Month 1', title: 'School things', icon: '🎒', words: ['pencil','book','bag','money'] },
  { id: 'm1-table',  month: 'Month 1', title: 'Table things',  icon: '🥣', words: ['cup','plate','spoon','bowl'] },
  { id: 'x-food',    month: 'More words', note: 'AjieLand food (month not on record)', title: 'Food', icon: '🍎', words: ['milk','apple','bread','juice'] },
  { id: 'x-party',   month: 'More words', note: "Jay's Birthday Party (month not on record)", title: 'Party table', icon: '🎂', words: ['fork','glass','chopsticks','noodles','rice'] },
];
window.WORDS = {
  father:  { en:'father',  zh:'爸爸',       emoji:'👨', coco:[], say:'where_is_father',  yes:'that_s_father' },
  mother:  { en:'mother',  zh:'媽媽',       emoji:'👩', coco:[], say:'where_is_mother',  yes:'that_s_mother' },
  brother: { en:'brother', zh:'哥哥 / 弟弟', emoji:'👦', coco:[], say:'where_is_brother', yes:'that_s_brother' },
  sister:  { en:'sister',  zh:'姊姊 / 妹妹', emoji:'👧', coco:[], say:'where_is_sister',  yes:'that_s_sister' },
  grandpa: { en:'grandpa', zh:'爺爺 / 外公', emoji:'👴', coco:[], say:'where_is_grandpa', yes:'that_s_grandpa' },
  grandma: { en:'grandma', zh:'奶奶 / 外婆', emoji:'👵', coco:[], say:'where_is_grandma', yes:'that_s_grandma' },
  pencil:  { en:'pencil',  zh:'鉛筆', emoji:'✏️', coco:[],                         say:'pencil', yes:'that_s_a_pencil' },
  book:    { en:'book',    zh:'書',   emoji:'📘', coco:['book'],                   say:'book',   yes:'that_s_a_book' },
  bag:     { en:'bag',     zh:'書包', emoji:'🎒', coco:['backpack','handbag'],     say:'bag',    yes:'that_s_a_bag' },
  money:   { en:'money',   zh:'錢',   emoji:'🪙', coco:[],                         say:'money',  yes:'that_s_money' },
  cup:     { en:'cup',     zh:'杯子', emoji:'☕', coco:['cup'],                    say:'cup',    yes:'that_s_a_cup' },
  plate:   { en:'plate',   zh:'盤子', emoji:'🍽️', coco:[],                         say:'plate',  yes:'that_s_a_plate' },
  spoon:   { en:'spoon',   zh:'湯匙', emoji:'🥄', coco:['spoon'],                  say:'spoon',  yes:'that_s_a_spoon' },
  bowl:    { en:'bowl',    zh:'碗',   emoji:'🥣', coco:['bowl'],                   say:'bowl',   yes:'that_s_a_bowl' },
  milk:    { en:'milk',    zh:'牛奶', emoji:'🥛', coco:[],                         say:'milk',   yes:'that_s_milk' },
  apple:   { en:'apple',   zh:'蘋果', emoji:'🍎', coco:['apple'],                  say:'apple',  yes:'that_s_an_apple' },
  bread:   { en:'bread',   zh:'麵包', emoji:'🍞', coco:[],                         say:'bread',  yes:'that_s_bread' },
  juice:   { en:'juice',   zh:'果汁', emoji:'🧃', coco:[],                         say:'juice',  yes:'that_s_juice' },
  fork:    { en:'fork',    zh:'叉子', emoji:'🍴', coco:['fork'],                   say:'fork',   yes:"That's a fork!" },
  glass:   { en:'glass',   zh:'玻璃杯', emoji:'🥛', coco:['wine glass','cup'],     say:'glass',  yes:"That's a glass!" },
  chopsticks:{ en:'chopsticks', zh:'筷子', emoji:'🥢', coco:[],                    say:'chopsticks', yes:'Chopsticks!' },
  noodles: { en:'noodles', zh:'麵', emoji:'🍜', coco:[],                           say:'noodles', yes:'Noodles!' },
  rice:    { en:'rice',    zh:'飯', emoji:'🍚', coco:[],                           say:'rice',   yes:'Rice!' },
};
// Text the device voice reads when a key above is not an Iris clip.
window.LINES = {
  where_is_father:'Where is father?', where_is_mother:'Where is mother?', where_is_brother:'Where is brother?',
  where_is_sister:'Where is sister?', where_is_grandpa:'Where is grandpa?', where_is_grandma:'Where is grandma?',
  that_s_father:"That's father!", that_s_mother:"That's mother!", that_s_brother:"That's brother!", that_s_sister:"That's sister!",
  that_s_grandpa:"That's grandpa!", that_s_grandma:"That's grandma!", that_s_a_pencil:"That's a pencil!", that_s_a_book:"That's a book!",
  that_s_a_bag:"That's a bag!", that_s_money:"That's money!", that_s_a_cup:"That's a cup!", that_s_a_plate:"That's a plate!",
  that_s_a_spoon:"That's a spoon!", that_s_a_bowl:"That's a bowl!", that_s_milk:"That's milk!", that_s_an_apple:"That's an apple!",
  that_s_bread:"That's bread!", that_s_juice:"That's juice!",
  great_job:'Great job!', yay:'Yay!', wonderful:'Wonderful!', you_did_it:'You did it!', super:'Super!', good_job:'Good job!',
  hooray:'Hooray!', great_job_you_are_a_star:'Great job! You are a star!', let_s_play:"Let's play!",
  timeup:"Time's up! Let's try another!",
};

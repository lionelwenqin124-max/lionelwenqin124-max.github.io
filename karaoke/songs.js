// Built-in songs: traditional / public-domain lyrics and melodies only.
// Token format per syllable: text/NOTE/beats
//   text ending "-" joins the next syllable (hyphen hidden), "=" joins with a visible hyphen.
//   "~" = melisma (the previous syllable keeps going on a new note).  "_/R/n" = rest.  NOTE "X" = clap/stomp/shout (no pitch).
const TW1 = 'Twin-/C4/1 kle,/C4/1 twin-/G4/1 kle,/G4/1 lit-/A4/1 tle/A4/1 star,/G4/2';
const TW2 = 'How/F4/1 I/F4/1 won-/E4/1 der/E4/1 what/D4/1 you/D4/1 are!/C4/2';

function omd(animal, a, s) { // Old MacDonald verse (key F)
  return [
    'Old/F4/1 Mac-/F4/1 Don-/F4/1 ald/C4/1 had/D4/1 a/D4/1 farm,/C4/2',
    'E=/A4/1 I=/A4/1 E=/G4/1 I=/G4/1 O!/F4/3',
    `And/C4/1 on/F4/1 his/F4/1 farm/F4/1 he/C4/1 had/D4/1 ${a}/D4/1 ${animal},/C4/2`,
    'E=/A4/1 I=/A4/1 E=/G4/1 I=/G4/1 O!/F4/3',
    `With/C4/.5 a/C4/.5 ${s}/F4/1 ${s}/F4/1 here,/F4/1 and/C4/.5 a/C4/.5 ${s}/F4/1 ${s}/F4/1 there,/F4/1`,
    `Here/F4/.5 a/F4/.5 ${s},/F4/1 there/F4/.5 a/F4/.5 ${s},/F4/1 ev-/F4/.5 ery-/F4/.5 where/F4/.5 a/F4/.5 ${s}/F4/1 ${s}!/F4/2`,
    'Old/F4/1 Mac-/F4/1 Don-/F4/1 ald/C4/1 had/D4/1 a/D4/1 farm,/C4/2',
    'E=/A4/1 I=/A4/1 E=/G4/1 I=/G4/1 O!/F4/4',
  ];
}
function wheels(subj, verb, w, two, sep = '') { // Wheels on the Bus verse (key F). two = 2-syllable subject e.g. ['wi-','pers']
  const s = two ? `${two[0]}/F4/.5 ${two[1]}/F4/.5 on/F4/.5 the/F4/.5` : `${subj}/F4/1 on/F4/.5 the/F4/.5`;
  return [
    `The/C4/1 ${s} bus/F4/1 ${verb}/A4/1 ${w[0]}${sep}/C5/1 ${w[1]}${sep}/A4/1 ${w[2]},/F4/2`,
    `${w[0]}${sep}/G4/1 ${w[1]}${sep}/E4/1 ${w[2]},/C4/2 ${w[0]}${sep}/C5/1 ${w[1]}${sep}/A4/1 ${w[2]},/F4/1`,
    `The/C4/1 ${s} bus/F4/1 ${verb}/A4/1 ${w[0]}${sep}/C5/1 ${w[1]}${sep}/A4/1 ${w[2]},/F4/2`,
    'all/G4/2 through/C4/1 the/C4/1 town./F4/4',
  ];
}
function happy(act, hit) { // If You're Happy verse (key G). act = 3 tokens' text, hit = 2 tokens after
  const [a1, a2, a3] = act, [h1, h2] = hit;
  return [
    `If/D4/.5 you're/D4/.5 hap-/G4/1 py/G4/.5 and/G4/.5 you/G4/.5 know/G4/.5 it,/G4/.5 ${a1}/F#4/.5 ${a2}/G4/1 ${a3}/A4/2 ${h1}/X/1 ${h2}/X/1 _/R/2`,
    `If/D4/.5 you're/D4/.5 hap-/A4/1 py/A4/.5 and/A4/.5 you/A4/.5 know/A4/.5 it,/A4/.5 ${a1}/G4/.5 ${a2}/A4/1 ${a3}/B4/2 ${h1}/X/1 ${h2}/X/1 _/R/2`,
    'If/B4/.5 you\'re/B4/.5 hap-/C5/1 py/C5/.5 and/C5/.5 you/C5/.5 know/E5/.5 it,/E5/1 then/C5/.5 your/C5/.5 face/C5/1 will/B4/.5 sure-/B4/.5 ly/A4/.5 show/A4/.5 it,/G4/1 _/R/2',
    `If/B4/.5 you're/B4/.5 hap-/A4/1 py/A4/.5 and/G4/.5 you/G4/.5 know/F#4/.5 it,/F#4/.5 ${a1}/A4/.5 ${a2}/F#4/1 ${a3}/G4/2 ${h1}/X/1 ${h2}/X/1 _/R/2`,
  ];
}
const HS = 'Head,/G4/1.5 shoul-/A4/.5 ders,/G4/1 knees/F4/1 and/E4/1 toes,/F4/1 ~/G4/2';

export const SONGS = [
  { id: 'twinkle', title: 'Twinkle, Twinkle, Little Star', emoji: '⭐', bpm: 96, bpb: 4, key: 'C', pickup: 0,
    // Video version (default): the Super Simple Songs video is played from YouTube (never hosted here). Lyrics + note track are our own public-domain
    // melody, laid over the video using only timing numbers: verse 1 phrases start at starts[0] + k*8 beats, verse 2 at starts[1] + k*8 beats.
    options: [{ id: 'video', short: '🎬 Video', label: 'Super Simple Songs video', vid: 'yCjJyiqpAuU' }, { id: 'synth', short: '🎹 Piano backing', label: 'Piano backing (made in your browser)' }],
    vsync: { beat: .6825, starts: [20.10, 85.53], transpose: 1, dur: 154 },
    verses: [[TW1, TW2,
      'Up/G4/1 a-/G4/1 bove/F4/1 the/F4/1 world/E4/1 so/E4/1 high,/D4/2',
      'Like/G4/1 a/G4/1 dia-/F4/1 mond/F4/1 in/E4/1 the/E4/1 sky./D4/2', TW1, TW2],
    ['When/C4/1 the/C4/1 blaz-/G4/1 ing/G4/1 sun/A4/1 is/A4/1 gone,/G4/2',
      'When/F4/1 he/F4/1 noth-/E4/1 ing/E4/1 shines/D4/1 up-/D4/1 on,/C4/2',
      'Then/G4/1 you/G4/1 show/F4/1 your/F4/1 lit-/E4/1 tle/E4/1 light,/D4/2',
      'Twin-/G4/1 kle,/G4/1 twin-/F4/1 kle,/F4/1 all/E4/1 the/E4/1 night./D4/2', TW1, TW2]] },
  { id: 'abc', title: 'The ABC Song', emoji: '🔤', bpm: 96, bpb: 4, key: 'C', pickup: 0,
    verses: [['A/C4/1 B/C4/1 C/G4/1 D/G4/1 E/A4/1 F/A4/1 G,/G4/2',
      'H/F4/1 I/F4/1 J/E4/1 K/E4/1 L/D4/.5 M/D4/.5 N/D4/.5 O/D4/.5 P,/C4/2',
      'Q/G4/1 R/G4/1 S,/F4/2 T/E4/1 U/E4/1 V,/D4/2',
      'W,/G4/1 ~/G4/1 ~/F4/2 X,/E4/1 Y/E4/.5 and/E4/.5 Z./D4/2',
      'Now/C4/1 I/C4/1 know/G4/1 my/G4/1 A/A4/1 B/A4/1 Cs,/G4/2',
      'Next/F4/1 time/F4/1 won\'t/E4/1 you/E4/1 sing/D4/1 with/D4/1 me?/C4/2']] },
  { id: 'head', title: 'Head, Shoulders, Knees and Toes', emoji: '🙆', bpm: 112, bpb: 4, key: 'C', pickup: 0,
    verses: [[`${HS} knees/D4/1 and/E4/1 toes,/F4/2`,
      `${HS} knees/E4/1 and/F4/1 toes,/G4/2`,
      'And/G4/1 eyes/A4/1 and/G4/1 ears/F4/1 and/E4/1 mouth/F4/1 and/G4/1 nose,/G4/1',
      `${HS} knees/D4/1 and/G4/1 toes!/C4/2`]] },
  { id: 'row', title: 'Row, Row, Row Your Boat', emoji: '🚣', bpm: 120, bpb: 3, key: 'C', pickup: 0,
    verses: [['Row,/C4/1.5 row,/C4/1.5 row/C4/1 your/D4/.5 boat/E4/1.5',
      'Gent-/E4/1 ly/D4/.5 down/E4/1 the/F4/.5 stream./G4/3',
      'Mer-/C5/.5 ri-/C5/.5 ly,/C5/.5 mer-/G4/.5 ri-/G4/.5 ly,/G4/.5 mer-/E4/.5 ri-/E4/.5 ly,/E4/.5 mer-/C4/.5 ri-/C4/.5 ly,/C4/.5',
      'Life/G4/1 is/F4/.5 but/E4/1 a/D4/.5 dream./C4/3']],
    repeat: 2 },
  { id: 'wheels', title: 'The Wheels on the Bus', emoji: '🚌', bpm: 120, bpb: 4, key: 'F', pickup: 1,
    verses: [wheels('wheels', 'go', ['round', 'and', 'round']),
      wheels('', 'go', ['swish', 'swish', 'swish'], ['wi-', 'pers'], ','),
      wheels('horn', 'goes', ['beep', 'beep', 'beep'], null, ',')] },
  { id: 'farm', title: 'Old MacDonald Had a Farm', emoji: '🐮', bpm: 120, bpb: 4, key: 'F', pickup: 0,
    verses: [omd('cow', 'a', 'moo'), omd('duck', 'a', 'quack')] },
  { id: 'happy', title: "If You're Happy and You Know It", emoji: '😊', bpm: 108, bpb: 4, key: 'G', pickup: 1,
    verses: [happy(['clap', 'your', 'hands!'], ['👏', '👏']),
      happy(['stomp', 'your', 'feet!'], ['🦶', '🦶']),
      happy(['shout', '"Hoo-', 'ray!"'], ['🎉', '🎉'])] },
];

// ---- Songs 'to sing along with the video' ----------------------------------------------------------------------------
// COPYRIGHTED recordings: NO lyrics, notes or audio are stored in this site. Each entry only points to the official/fan YouTube video,
// which is played through the standard YouTube embed. (Teachers can paste their own lyrics in the browser; those stay in that browser only.)
export const VIDEO_SONGS = [
  { id: 'v-perfect-night', title: 'Perfect Night (Holiday Remix)', artist: 'LE SSERAFIM', emoji: '✨', vidSong: true,
    options: [
      { id: 'o1', short: '🎬 Visualizer', label: 'Holiday Remix official visualizer', vid: 'Uf4nGafC-zw' },
      { id: 'o2', short: '📝 Lyric video', label: 'Holiday Remix lyric video (fan-made)', vid: 'bUH6T1icguk' },
      { id: 'o3', short: '💃 Dance MV', label: 'Original "Perfect Night" choreography MV', vid: 'oKBwWQI-IoI' }] },
  { id: 'v-made-my-night', title: 'Made My Night (Holiday Remix)', artist: 'LE SSERAFIM', emoji: '🌙', vidSong: true,
    options: [
      { id: 'o1', short: '🎬 Visualizer', label: 'Holiday Remix official visualizer', vid: 'fCdz1ffgzWw' },
      { id: 'o2', short: '📝 Lyric video', label: 'Original "Made My Night" lyric video (fan-made)', vid: 'SxlPWabzTwA' }] },
  { id: 'v-wheels-bus', title: 'The Wheels on the Bus (Noodle & Pals)', artist: 'Noodle & Pals', emoji: '🚌', vidSong: true,
    options: [{ id: 'o1', short: '🎬 Video', label: 'Noodle & Pals video', vid: 'IRap6FOoZKA' }] },
];

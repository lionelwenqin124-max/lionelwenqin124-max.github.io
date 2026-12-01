/* Mouth Lab · data. KK symbols as in American English Phonetics (Sun), Ch. 3 & Ch. 4. */
window.DATA = {
/* 5 height levels: high 0, mid-high .25, mid .5, mid-low .75, low 1. Advancement: front 0, central .5, back 1.
   F1-F3 (Hz) are typical adult-male American English values (after Hillenbrand et al. 1995 / Peterson & Barney 1952), used by the synth. */
vowels: [
  {ipa:"i", h5:"high",     adv:"front",   h:0,   b:0,    rounded:false, tense:true,  retro:false, simple:true, F:[280,2250,2950], words:["meet","seat","sea"]},
  {ipa:"ɪ", h5:"mid-high", adv:"front",   h:.25, b:.06,  rounded:false, tense:false, retro:false, simple:true, F:[400,1950,2550], words:["sit","dip"]},
  {ipa:"e", h5:"mid",      adv:"front",   h:.5,  b:0,    rounded:false, tense:true,  retro:false, simple:true, F:[460,2050,2650], words:["mate","day"]},
  {ipa:"ɛ", h5:"mid-low",  adv:"front",   h:.75, b:.04,  rounded:false, tense:false, retro:false, simple:true, F:[560,1800,2500], words:["met","bed"]},
  {ipa:"æ", h5:"low",      adv:"front",   h:1,   b:.06,  rounded:false, tense:false, retro:false, simple:true, F:[680,1700,2420], words:["mat","track"]},
  {ipa:"ɝ", h5:"mid",      adv:"central", h:.5,  b:.42,  rounded:true,  tense:true,  retro:true,  simple:true, F:[480,1330,1650], words:["fur","bird"], stress:"stressed"},
  {ipa:"ɚ", h5:"mid",      adv:"central", h:.5,  b:.58,  rounded:true,  tense:false, retro:true,  simple:true, F:[480,1380,1700], words:["teacher","further (2nd syllable)"], stress:"unstressed"},
  {ipa:"ʌ", h5:"mid-low",  adv:"central", h:.75, b:.42,  rounded:false, tense:false, retro:false, simple:true, F:[620,1200,2450], words:["cup","come"], stress:"stressed"},
  {ipa:"ə", h5:"mid-low",  adv:"central", h:.75, b:.58,  rounded:false, tense:false, retro:false, simple:true, F:[520,1400,2450], words:["sofa","above (1st syllable)"], stress:"unstressed"},
  {ipa:"u", h5:"high",     adv:"back",    h:0,   b:1,    rounded:true,  tense:true,  retro:false, simple:true, F:[300,850,2250], words:["food","troop"]},
  {ipa:"ʊ", h5:"mid-high", adv:"back",    h:.25, b:.94,  rounded:true,  tense:false, retro:false, simple:true, F:[430,1030,2300], words:["foot","cook"]},
  {ipa:"o", h5:"mid",      adv:"back",    h:.5,  b:1,    rounded:true,  tense:true,  retro:false, simple:true, F:[480,880,2450], words:["boat","soak"]},
  {ipa:"ɔ", h5:"mid-low",  adv:"back",    h:.75, b:1,    rounded:true,  tense:true,  retro:false, simple:true, F:[580,860,2450], words:["bought","draw"]},
  {ipa:"ɑ", h5:"low",      adv:"back",    h:1,   b:.96,  rounded:false, tense:true,  retro:false, simple:true, F:[740,1100,2450], words:["got","father"]},
  {ipa:"a", h5:"low",      adv:"central", h:1,   b:.5,   rounded:false, tense:null,  retro:false, simple:false, F:[760,1350,2500], words:["like (on-glide)","house (on-glide)"]}
],
diphthongs: [
  {ipa:"aɪ", from:"a", to:"ɪ", word:"like", note:"/a/ (low central on-glide) → /ɪ/. Tongue rises and moves forward; jaw closes."},
  {ipa:"aʊ", from:"a", to:"ʊ", word:"house", note:"/a/ (low central on-glide) → /ʊ/. Tongue rises and moves back; lips round."},
  {ipa:"ɔɪ", from:"ɔ", to:"ɪ", word:"boy", note:"/ɔ/ (mid-low back, rounded) → /ɪ/. Tongue moves up and forward; lips unround."}
],
places: [
  {id:"bilabial",    name:"Bilabial",    hint:"both lips"},
  {id:"labiodental", name:"Labiodental", hint:"lower lip + upper teeth"},
  {id:"interdental", name:"Interdental", hint:"tongue tip between teeth"},
  {id:"alveolar",    name:"Alveolar",    hint:"tongue tip + alveolar ridge"},
  {id:"palatal",     name:"Palatal",     hint:"tongue front + hard palate"},
  {id:"velar",       name:"Velar",       hint:"tongue back + soft palate"},
  {id:"glottal",     name:"Glottal",     hint:"vocal folds (glottis)"}
],
manners: [
  {id:"stop",      name:"Stop",      hint:"full closure, then release (plosive)"},
  {id:"fricative", name:"Fricative", hint:"narrow gap, turbulent hiss"},
  {id:"affricate", name:"Affricate", hint:"stop + fricative"},
  {id:"nasal",     name:"Nasal",     hint:"mouth closed, velum lowered"},
  {id:"liquid",    name:"Liquid",    hint:"lateral /l/ or retroflex /r/"},
  {id:"glide",     name:"Glide",     hint:"vowel-like, quick movement"}
],
/* Consonants as in Ch. 4 Tables 6–7 (K.K. book convention). /w, hw/ are bilabial-velar, so they are listed under both places. */
consonants: [
  {ipa:"p", voice:"voiceless", place:["bilabial"], manner:"stop", mannerFull:"stop (plosive)", word:"pin"},
  {ipa:"b", voice:"voiced", place:["bilabial"], manner:"stop", mannerFull:"stop (plosive)", word:"bin"},
  {ipa:"t", voice:"voiceless", place:["alveolar"], manner:"stop", mannerFull:"stop (plosive)", word:"two"},
  {ipa:"d", voice:"voiced", place:["alveolar"], manner:"stop", mannerFull:"stop (plosive)", word:"do"},
  {ipa:"k", voice:"voiceless", place:["velar"], manner:"stop", mannerFull:"stop (plosive)", word:"kid"},
  {ipa:"g", voice:"voiced", place:["velar"], manner:"stop", mannerFull:"stop (plosive)", word:"give"},
  {ipa:"f", voice:"voiceless", place:["labiodental"], manner:"fricative", mannerFull:"fricative", word:"fine"},
  {ipa:"v", voice:"voiced", place:["labiodental"], manner:"fricative", mannerFull:"fricative", word:"vine"},
  {ipa:"θ", voice:"voiceless", place:["interdental"], manner:"fricative", mannerFull:"fricative", word:"think"},
  {ipa:"ð", voice:"voiced", place:["interdental"], manner:"fricative", mannerFull:"fricative", word:"they"},
  {ipa:"s", voice:"voiceless", place:["alveolar"], manner:"fricative", mannerFull:"fricative", word:"Sue"},
  {ipa:"z", voice:"voiced", place:["alveolar"], manner:"fricative", mannerFull:"fricative", word:"zoo"},
  {ipa:"ʃ", voice:"voiceless", place:["palatal"], manner:"fricative", mannerFull:"fricative", word:"ship"},
  {ipa:"ʒ", voice:"voiced", place:["palatal"], manner:"fricative", mannerFull:"fricative", word:"rouge"},
  {ipa:"h", voice:"voiceless", place:["glottal"], manner:"fricative", mannerFull:"fricative", word:"horse"},
  {ipa:"tʃ", voice:"voiceless", place:["palatal"], manner:"affricate", mannerFull:"affricate", word:"chin"},
  {ipa:"dʒ", voice:"voiced", place:["palatal"], manner:"affricate", mannerFull:"affricate", word:"jean"},
  {ipa:"m", voice:"voiced", place:["bilabial"], manner:"nasal", mannerFull:"nasal", word:"mint"},
  {ipa:"n", voice:"voiced", place:["alveolar"], manner:"nasal", mannerFull:"nasal", word:"nice"},
  {ipa:"ŋ", voice:"voiced", place:["velar"], manner:"nasal", mannerFull:"nasal", word:"sing", final:true},
  {ipa:"l", voice:"voiced", place:["alveolar"], manner:"liquid", mannerFull:"liquid (lateral)", word:"lice"},
  {ipa:"r", voice:"voiced", place:["palatal"], manner:"liquid", mannerFull:"liquid (retroflex)", word:"race"},
  {ipa:"hw", voice:"voiceless", place:["bilabial","velar"], manner:"glide", mannerFull:"glide", word:"why", bv:true},
  {ipa:"w", voice:"voiced", place:["bilabial","velar"], manner:"glide", mannerFull:"glide", word:"wind", bv:true},
  {ipa:"j", voice:"voiced", place:["palatal"], manner:"glide", mannerFull:"glide", word:"yes"}
],
followVowels: ["ɑ","i","u"]
};

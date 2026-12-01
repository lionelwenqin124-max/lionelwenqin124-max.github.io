(function () {
  var push = globalThis.TOEFL_BUILD.bankPush;

  push("subject-verb-agreement", [
    {
      id: "bank-sva-1",
      kind: "completion",
      sentence: "The list of reserved books _____ on the counter today.",
      choices: ["are", "is", "be", "have"],
      answer: 1,
      explanation: "The head noun is list, which is singular. Of reserved books only tells which list. Today fits the present, so the verb is is, not are."
    },
    {
      id: "bank-sva-2",
      kind: "completion",
      sentence: "Either the coaches or the captain _____ the final roster.",
      choices: ["submit", "submits", "are submitting", "have submitted"],
      answer: 1,
      explanation: "With either...or, the verb agrees with the subject closer to it. Captain is singular and stands next to the verb, so the form is submits."
    },
    {
      id: "bank-sva-3",
      kind: "error",
      segments: [
        { text: "The ", mark: null },
        { text: "quality", mark: "A" },
        { text: " of the recordings ", mark: null },
        { text: "have improved", mark: "B" },
        { text: " this ", mark: null },
        { text: "semester", mark: "C" },
        { text: " according to the student ", mark: null },
        { text: "survey", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "B",
      explanation: "Quality is the singular subject. Of the recordings does not make it plural, so the verb is has improved. Semester and survey are fine."
    },
    {
      id: "bank-sva-4",
      kind: "error",
      segments: [
        { text: "Everybody", mark: "A" },
        { text: " in the two dorms ", mark: null },
        { text: "have", mark: "B" },
        { text: " a key ", mark: null },
        { text: "card", mark: "C" },
        { text: " after ", mark: null },
        { text: "orientation", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "B",
      explanation: "Everybody is grammatically singular, even when it refers to people in two dorms. The verb must be has. A key card is a correct singular object."
    }
  ]);

  push("parallelism", [
    {
      id: "bank-par-1",
      kind: "completion",
      sentence: "The hike requires sturdy shoes, a full bottle, and _____.",
      choices: ["to bring a map", "a folded map", "mapping the trail", "that a map"],
      answer: 1,
      explanation: "Sturdy shoes and a full bottle are noun phrases. A folded map continues that pattern. An infinitive, a gerund, and a that-clause do not match the other two items."
    },
    {
      id: "bank-par-2",
      kind: "completion",
      sentence: "During the break she planned to stretch, to drink water, and _____.",
      choices: ["review her notes", "to review her notes", "reviewing her notes", "reviewed her notes"],
      answer: 1,
      explanation: "The series is to stretch, to drink, and to review. Each item needs the infinitive with to. A bare verb or a gerund breaks the pattern."
    },
    {
      id: "bank-par-3",
      kind: "error",
      segments: [
        { text: "The ad promises ", mark: null },
        { text: "free shipping", mark: "A" },
        { text: ", ", mark: null },
        { text: "low prices", mark: "B" },
        { text: ", and ", mark: null },
        { text: "that customers will be satisfied", mark: "C" },
        { text: " with every ", mark: null },
        { text: "order", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "C",
      explanation: "Free shipping and low prices are noun phrases. That customers will be satisfied is a clause, so it is not parallel. A noun such as satisfaction would match. Order is a normal noun."
    },
    {
      id: "bank-par-4",
      kind: "error",
      segments: [
        { text: "He spent the afternoon ", mark: null },
        { text: "sorting", mark: "A" },
        { text: " slides, ", mark: null },
        { text: "labeling", mark: "B" },
        { text: " boxes, and ", mark: null },
        { text: "to vacuum", mark: "C" },
        { text: " the ", mark: null },
        { text: "studio", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "C",
      explanation: "After spent the afternoon, sorting and labeling are gerunds. To vacuum does not match that shape. Vacuuming would keep the same -ing pattern."
    }
  ]);

  push("word-form", [
    {
      id: "bank-wf-1",
      kind: "completion",
      sentence: "The clinic offers free _____ to all first-year students.",
      choices: ["advise", "advising", "advice", "advised"],
      answer: 2,
      explanation: "Offers needs a noun as its object. Advice is the noun. Advise is the verb, and advised is a verb form."
    },
    {
      id: "bank-wf-2",
      kind: "completion",
      sentence: "She measured the sample _____ before recording the mass.",
      choices: ["careful", "care", "carefully", "caring"],
      answer: 2,
      explanation: "Measured is a verb, so the modifier must be an adverb. Carefully tells how she measured. Careful is an adjective, and care is a noun."
    },
    {
      id: "bank-wf-3",
      kind: "error",
      segments: [
        { text: "The dancers moved ", mark: null },
        { text: "grace", mark: "A" },
        { text: " across ", mark: null },
        { text: "the stage", mark: "B" },
        { text: " during the final ", mark: null },
        { text: "scene", mark: "C" },
        { text: " of the ", mark: null },
        { text: "show", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Moved needs an adverb. The adverb is gracefully, not the noun grace. The stage, scene, and show are correct nouns."
    },
    {
      id: "bank-wf-4",
      kind: "error",
      segments: [
        { text: "His ", mark: null },
        { text: "decide", mark: "A" },
        { text: " to leave ", mark: null },
        { text: "the major", mark: "B" },
        { text: " surprised ", mark: null },
        { text: "his", mark: "C" },
        { text: " ", mark: null },
        { text: "parents", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "His must be followed by a noun. The noun is decision. Decide is a verb and cannot be the subject of surprised."
    }
  ]);

  push("articles", [
    {
      id: "bank-art-1",
      kind: "completion",
      sentence: "He hopes to earn _____ M.A. in linguistics someday.",
      choices: ["a", "an", "the", "that"],
      answer: 1,
      explanation: "The abbreviation M.A. starts with a vowel sound, so an is the right article and a is not. Someday presents a degree that has not already been specified, which rules out the and that."
    },
    {
      id: "bank-art-2",
      kind: "completion",
      sentence: "_____ Himalayas form the northern border of India.",
      choices: ["A", "An", "The", "Those"],
      answer: 2,
      explanation: "The names of mountain ranges take the definite article: the Himalayas. A and an do not fit a plural name, and those needs an earlier mention."
    },
    {
      id: "bank-art-3",
      kind: "completion",
      sentence: "She is _____ only first-year student on the research team.",
      choices: ["a", "an", "the", "one"],
      answer: 2,
      explanation: "Only marks a unique person in this group, so English uses the only. A and an introduce one example among many, and one only is the wrong word order."
    },
    {
      id: "bank-art-4",
      kind: "error",
      segments: [
        { text: "We visited ", mark: null },
        { text: "the", mark: "A" },
        { text: " Mount Rainier ", mark: null },
        { text: "on", mark: "B" },
        { text: " Saturday ", mark: null },
        { text: "with", mark: "C" },
        { text: " our ", mark: null },
        { text: "class", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "A peak whose name already includes Mount does not take the. Say Mount Rainier. On Saturday and with our class are ordinary correct phrases."
    }
  ]);

  push("verb-tense", [
    {
      id: "bank-tense-1",
      kind: "completion",
      sentence: "By next June she _____ here for three years.",
      choices: ["will live", "will have lived", "lived", "has lived"],
      answer: 1,
      explanation: "By next June sets a future deadline, and for three years measures time up to that deadline. Will have lived is the future perfect. Will live does not show completion before that date."
    },
    {
      id: "bank-tense-2",
      kind: "completion",
      sentence: "While I _____ the soup, the power went out.",
      choices: ["stir", "was stirring", "am stirring", "had stir"],
      answer: 1,
      explanation: "Went out is past. Was stirring shows an action in progress when that past event interrupted it. Am stirring is present, stir does not match went, and had stir is not a real verb form."
    },
    {
      id: "bank-tense-3",
      kind: "error",
      segments: [
        { text: "Last night he ", mark: null },
        { text: "finishes", mark: "A" },
        { text: " the problem set ", mark: null },
        { text: "before", mark: "B" },
        { text: " midnight ", mark: null },
        { text: "without", mark: "C" },
        { text: " any ", mark: null },
        { text: "help", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Last night places the action in the past, so the verb is finished, not the present finishes. Before midnight and without any help are correct modifiers."
    },
    {
      id: "bank-tense-4",
      kind: "error",
      segments: [
        { text: "They ", mark: null },
        { text: "have visited", mark: "A" },
        { text: " Kyoto ", mark: null },
        { text: "in", mark: "B" },
        { text: " 2019 ", mark: null },
        { text: "during", mark: "C" },
        { text: " a school ", mark: null },
        { text: "trip", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "A finished time such as in 2019 takes the simple past, visited. The present perfect, have visited, is not used with a completed past date. In and during are the right prepositions."
    }
  ]);

  push("reduced-clauses", [
    {
      id: "bank-red-1",
      kind: "completion",
      sentence: "The photos _____ in the exhibit were taken by students.",
      choices: ["showing", "shown", "show", "shows"],
      answer: 1,
      explanation: "The photos were displayed; they did not show something. Shown is a reduced passive relative clause, short for that were shown. Showing would need an object."
    },
    {
      id: "bank-red-2",
      kind: "completion",
      sentence: "_____ by the noise, the speaker paused.",
      choices: ["Distracting", "Distracted", "Distract", "Distracts"],
      answer: 1,
      explanation: "The opening phrase modifies the speaker, who received the distraction. Distracted by the noise is a reduced passive. Distracting by the noise is not a grammatical modifier here."
    },
    {
      id: "bank-red-3",
      kind: "error",
      segments: [
        { text: "The equipment ", mark: null },
        { text: "ordering", mark: "A" },
        { text: " last week ", mark: null },
        { text: "has not arrived", mark: "B" },
        { text: " at the ", mark: null },
        { text: "loading", mark: "C" },
        { text: " ", mark: null },
        { text: "dock", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "The equipment was ordered; it did not order anything. The reduced passive is ordered. Has not arrived correctly reports a past action with a present result."
    },
    {
      id: "bank-red-4",
      kind: "error",
      segments: [
        { text: "Finished", mark: "A" },
        { text: " the essay, ", mark: null },
        { text: "Jordan", mark: "B" },
        { text: " submitted ", mark: null },
        { text: "it", mark: "C" },
        { text: " ", mark: null },
        { text: "online", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "A perfect participial phrase needs having: Having finished the essay, Jordan submitted it. The simple past finished cannot open the sentence this way. Jordan is the right subject, so the phrase is not dangling once Having is added."
    }
  ]);

  push("inversion", [
    {
      id: "bank-inv-1",
      kind: "completion",
      sentence: "Seldom _____ such a quiet reading room.",
      choices: ["we find", "do we find", "we did find", "find we"],
      answer: 1,
      explanation: "Seldom at the front reverses subject and helping verb. Do we find is that reversed order. We find leaves the subject first, which this opener does not allow."
    },
    {
      id: "bank-inv-2",
      kind: "completion",
      sentence: "Under no circumstances _____ pens allowed in the archive.",
      choices: ["are", "is", "be", "being"],
      answer: 0,
      explanation: "Under no circumstances also forces inversion, and pens is plural. Under no circumstances are pens allowed puts are before the subject. Is would not agree with pens."
    },
    {
      id: "bank-inv-3",
      kind: "error",
      segments: [
        { text: "Not once ", mark: null },
        { text: "he offered", mark: "A" },
        { text: " to share ", mark: null },
        { text: "his", mark: "B" },
        { text: " notes ", mark: null },
        { text: "with", mark: "C" },
        { text: " the ", mark: null },
        { text: "group", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Not once at the front requires did before the subject: Not once did he offer. His notes and with the group are correct."
    },
    {
      id: "bank-inv-4",
      kind: "error",
      segments: [
        { text: "So confusing ", mark: null },
        { text: "the map was", mark: "A" },
        { text: " that ", mark: null },
        { text: "we missed", mark: "B" },
        { text: " the ", mark: null },
        { text: "trailhead", mark: "C" },
        { text: " by a ", mark: null },
        { text: "kilometer", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "When so plus an adjective opens the sentence, the verb comes before the subject: So confusing was the map. We missed the trailhead is a correct result clause."
    }
  ]);

  push("prepositions", [
    {
      id: "bank-prep-1",
      kind: "completion",
      sentence: "The theory is based _____ years of field notes.",
      choices: ["in", "on", "at", "to"],
      answer: 1,
      explanation: "Based takes the preposition on. Based on means supported by. In, at, and to are not the preposition this adjective uses."
    },
    {
      id: "bank-prep-2",
      kind: "completion",
      sentence: "She has been interested _____ coastal birds since childhood.",
      choices: ["on", "in", "at", "to"],
      answer: 1,
      explanation: "Interested takes in. Interested in names the topic that holds someone's attention. On, at, and to do not complete this adjective."
    },
    {
      id: "bank-prep-3",
      kind: "error",
      segments: [
        { text: "We discussed ", mark: null },
        { text: "about", mark: "A" },
        { text: " the proposal ", mark: null },
        { text: "for", mark: "B" },
        { text: " an ", mark: null },
        { text: "hour", mark: "C" },
        { text: " after ", mark: null },
        { text: "lunch", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Discuss already includes the idea of about, so the noun proposal is enough. The extra word about should be removed. For an hour and after lunch are acceptable time phrases."
    },
    {
      id: "bank-prep-4",
      kind: "error",
      segments: [
        { text: "The result depends ", mark: null },
        { text: "of", mark: "A" },
        { text: " the temperature ", mark: null },
        { text: "in", mark: "B" },
        { text: " the ", mark: null },
        { text: "room", mark: "C" },
        { text: " at ", mark: null },
        { text: "noon", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Depend takes on, not of. The result depends on the temperature. In the room and at noon are correct."
    }
  ]);

  push("vocabulary", [
    {
      id: "bank-vocab-1",
      kind: "completion",
      sentence: "Please _____ the receipt. You may need it for a refund.",
      choices: ["retain", "resign", "rescue", "recount"],
      answer: 0,
      explanation: "Retain means keep. The next sentence gives the reason for keeping the receipt. Resign, rescue, and recount do not mean keep a piece of paper for later proof."
    },
    {
      id: "bank-vocab-2",
      kind: "completion",
      sentence: "The witness could not _____ the date of the meeting.",
      choices: ["recall", "recoil", "recur", "recite"],
      answer: 0,
      explanation: "Recall means remember. Recoil means draw back in fear, recur means happen again, and recite means speak a memorized text aloud. Only recall fits a forgotten date."
    },
    {
      id: "bank-vocab-3",
      kind: "completion",
      sentence: "A short walk after lunch can _____ afternoon drowsiness.",
      choices: ["lessen", "listen", "license", "linger"],
      answer: 0,
      explanation: "Lessen means reduce. A walk can reduce sleepiness. Listen, license, and linger do not take drowsiness as an object in this meaning."
    },
    {
      id: "bank-vocab-4",
      kind: "error",
      segments: [
        { text: "She was formally ", mark: null },
        { text: "excepted", mark: "A" },
        { text: " into ", mark: null },
        { text: "the honors", mark: "B" },
        { text: " program ", mark: null },
        { text: "last", mark: "C" },
        { text: " ", mark: null },
        { text: "spring", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Accepted means admitted. Excepted means left out, which is the opposite of joining a program. Into the honors program and last spring are correct around the wrong word."
    }
  ]);

  push("pronoun-agreement", [
    {
      id: "bank-pron-1",
      kind: "completion",
      sentence: "One of the lamps is broken. _____ shade is cracked.",
      choices: ["Its", "Their", "They", "Them"],
      answer: 0,
      explanation: "One is singular, so the lamp takes the singular possessive its. Their would point to all the lamps, and they and them are not possessives."
    },
    {
      id: "bank-pron-2",
      kind: "completion",
      sentence: "The twins left _____ backpacks in the gym.",
      choices: ["their", "his", "its", "her"],
      answer: 0,
      explanation: "Twins is plural, so the possessive is their. His, its, and her are singular and do not match a plural subject."
    },
    {
      id: "bank-pron-3",
      kind: "error",
      segments: [
        { text: "A person who wants a refund should bring ", mark: null },
        { text: "your", mark: "A" },
        { text: " receipt ", mark: null },
        { text: "to", mark: "B" },
        { text: " the ", mark: null },
        { text: "front", mark: "C" },
        { text: " ", mark: null },
        { text: "desk", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "A person is third person, so the pronoun cannot shift to your, which is second person. Use a receipt, or his or her receipt. To the front desk is correct."
    },
    {
      id: "bank-pron-4",
      kind: "error",
      segments: [
        { text: "The kittens lost ", mark: null },
        { text: "its", mark: "A" },
        { text: " collars ", mark: null },
        { text: "during", mark: "B" },
        { text: " the ", mark: null },
        { text: "move", mark: "C" },
        { text: " last ", mark: null },
        { text: "Friday", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Kittens is plural, so the possessive is their, not the singular its. Collars agrees with more than one kitten. During the move last Friday is a correct time phrase."
    }
  ]);

  push("comparatives", [
    {
      id: "bank-comp-1",
      kind: "completion",
      sentence: "This problem is _____ than the one on the quiz.",
      choices: ["hard", "harder", "more hard", "hardest"],
      answer: 1,
      explanation: "Than compares two things, so the form is the comparative harder. Hard has no comparison, more hard is not the standard form, and hardest is the superlative."
    },
    {
      id: "bank-comp-2",
      kind: "completion",
      sentence: "Of the three designs, the blue one is the _____.",
      choices: ["more practical", "most practical", "practicaler", "practicaller"],
      answer: 1,
      explanation: "Of the three compares more than two, so the sentence needs the superlative most practical. More practical compares only two. Practical does not take the -er ending."
    },
    {
      id: "bank-comp-3",
      kind: "error",
      segments: [
        { text: "She is ", mark: null },
        { text: "more taller", mark: "A" },
        { text: " than ", mark: null },
        { text: "her brother", mark: "B" },
        { text: " by ", mark: null },
        { text: "several", mark: "C" },
        { text: " ", mark: null },
        { text: "centimeters", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Taller is already the comparative of tall. Adding more creates a double comparative. Use taller than. Her brother and several centimeters do not need to change."
    },
    {
      id: "bank-comp-4",
      kind: "error",
      segments: [
        { text: "This is ", mark: null },
        { text: "the most easiest", mark: "A" },
        { text: " route ", mark: null },
        { text: "to", mark: "B" },
        { text: " the ", mark: null },
        { text: "stadium", mark: "C" },
        { text: " from ", mark: null },
        { text: "here", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Easiest is already the superlative. Most must not be added. The correct phrase is the easiest route. To the stadium from here is a normal prepositional ending."
    }
  ]);

  push("conjunctions", [
    {
      id: "bank-conj-1",
      kind: "completion",
      sentence: "_____ it was snowing, the buses kept running.",
      choices: ["Although", "Because of", "Despite", "During"],
      answer: 0,
      explanation: "Although introduces a full clause, it was snowing, and shows contrast. Because of, despite, and during are prepositions and cannot be followed directly by a subject and a verb."
    },
    {
      id: "bank-conj-2",
      kind: "completion",
      sentence: "Bring a pencil _____ a pen. Either one is fine.",
      choices: ["and", "or", "but", "nor"],
      answer: 1,
      explanation: "Either one is fine means one item is enough, so the coordinator is or. And would require both. Nor needs neither, and but would signal contrast that the second sentence does not support."
    },
    {
      id: "bank-conj-3",
      kind: "error",
      segments: [
        { text: "The match was postponed ", mark: null },
        { text: "due to", mark: "A" },
        { text: " the field ", mark: null },
        { text: "was", mark: "B" },
        { text: " muddy ", mark: null },
        { text: "after", mark: "C" },
        { text: " heavy ", mark: null },
        { text: "rain", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Due to is a preposition and must be followed by a noun, not by a clause. The field was muddy is a clause, so the connector should be because. Was, after, and rain are correct once because replaces due to."
    },
    {
      id: "bank-conj-4",
      kind: "error",
      segments: [
        { text: "Scarcely had we sat down ", mark: null },
        { text: "than", mark: "A" },
        { text: " the lights ", mark: null },
        { text: "went", mark: "B" },
        { text: " out ", mark: null },
        { text: "in", mark: "C" },
        { text: " the whole ", mark: null },
        { text: "hall", mark: "D" },
        { text: ".", mark: null }
      ],
      answer: "A",
      explanation: "Scarcely pairs with when: Scarcely had we sat down when the lights went out. Than pairs with no sooner, not with scarcely. Went out and in the hall are correct."
    }
  ]);

  push("listening-gist", [
    {
      id: "bank-listen-gist-1",
      kind: "listening",
      clips: [
        { who: "M", text: "Are you taking the campus loop or the city bus to the museum?" },
        { who: "W", text: "The loop stops at the door, but it runs only every forty minutes. The city bus is faster if we walk two blocks." },
        { who: "M", text: "Then the city bus it is. I do not want to wait in this wind." },
        { who: "N", text: "What are the speakers mainly discussing?" }
      ],
      stem: "What are the speakers mainly discussing?",
      choices: [
        "Which bus to take to the museum",
        "A class project about city transit",
        "Why the museum closed early",
        "How to buy a monthly pass"
      ],
      answer: 0,
      explanation: "They compare two ways to reach the museum and choose the city bus to avoid a long wait. They do not discuss a project, a closing, or a pass."
    },
    {
      id: "bank-listen-gist-2",
      kind: "listening",
      clips: [
        { who: "W", text: "I cannot find my student card, and the gym will not let me in without it." },
        { who: "M", text: "The union desk issues a one-day pass if you show another photo card." },
        { who: "W", text: "I have my license. I will stop there before practice." },
        { who: "N", text: "What is the conversation mainly about?" }
      ],
      stem: "What is the conversation mainly about?",
      choices: [
        "Canceling evening practice",
        "Getting a temporary pass so she can enter the gym",
        "Applying for a driver's license",
        "Paying a new gym membership"
      ],
      answer: 1,
      explanation: "She cannot enter without her student card, and he tells her where to get a one-day pass. The license is only the photo she will show. Practice is not canceled."
    },
    {
      id: "bank-listen-gist-3",
      kind: "listening",
      clips: [
        { who: "M", text: "The heater in our room is blowing cold air again." },
        { who: "W", text: "I can call the hall office, or you can stop by on your way to class." },
        { who: "M", text: "You are closer to the phone. I will write the room number so the request is clear." },
        { who: "N", text: "What are the speakers mainly discussing?" }
      ],
      stem: "What are the speakers mainly discussing?",
      choices: [
        "Which class meets first",
        "Buying a new heater",
        "How to report a heater that is not working",
        "Heating the entire residence hall"
      ],
      answer: 2,
      explanation: "The heater blows cold air, and they decide that she will call the hall office while he supplies the room number. The topic is reporting the repair, not heating the whole building."
    },
    {
      id: "bank-listen-gist-4",
      kind: "listening",
      clips: [
        { who: "W", text: "The calculator for statistics costs more than I expected." },
        { who: "M", text: "The library lends one for four hours. That covers tonight's problem set." },
        { who: "W", text: "Then I will borrow one and decide about buying later." },
        { who: "N", text: "What are the speakers mainly discussing?" }
      ],
      stem: "What are the speakers mainly discussing?",
      choices: [
        "Dropping the statistics course",
        "Sharing a laptop during lecture",
        "The length of the problem set only",
        "Whether to buy a calculator or borrow one"
      ],
      answer: 3,
      explanation: "She is surprised by the price, he offers a four-hour library loan, and she chooses to borrow for now. The problem set explains why four hours is enough. It is not the whole topic."
    }
  ]);

  push("listening-detail", [
    {
      id: "bank-listen-detail-1",
      kind: "listening",
      clips: [
        { who: "W", text: "The pool closes at nine tonight, not at ten." },
        { who: "M", text: "Are the lap lanes still three through five?" },
        { who: "W", text: "Lane four is the only lap lane open. Bring a towel. The desk stopped lending them." },
        { who: "N", text: "What time does the pool close tonight?" }
      ],
      stem: "What time does the pool close tonight?",
      choices: ["Eight", "Nine", "Ten", "Four"],
      answer: 1,
      explanation: "She says the pool closes at nine tonight, not at ten. Lane four is which lane is open, not the closing time."
    },
    {
      id: "bank-listen-detail-2",
      kind: "listening",
      clips: [
        { who: "M", text: "The lab fee is twelve dollars, due Friday." },
        { who: "W", text: "Can I pay in the app?" },
        { who: "M", text: "No. Cash or card at the department window, before noon." },
        { who: "N", text: "How should the fee be paid?" }
      ],
      stem: "How should the fee be paid?",
      choices: [
        "In the app any time on Friday",
        "With cash or a card at the department window before noon",
        "By mailing twelve dollars to the instructor",
        "With a library fine instead of money"
      ],
      answer: 1,
      explanation: "He rejects the app and says cash or card at the department window before noon. Twelve dollars is the amount, and Friday is the day, but the question asks for the method."
    },
    {
      id: "bank-listen-detail-3",
      kind: "listening",
      clips: [
        { who: "W", text: "The concert shuttle leaves from bay four at six ten." },
        { who: "M", text: "And the ride back?" },
        { who: "W", text: "Nine forty, same bay. If you miss it, the city bus is the only way back." },
        { who: "N", text: "What time does the shuttle leave for the concert?" }
      ],
      stem: "What time does the shuttle leave for the concert?",
      choices: ["4:00", "6:10", "9:40", "10:06"],
      answer: 1,
      explanation: "The departure is six ten from bay four. Nine forty is the return, and bay four is a place, not a time."
    },
    {
      id: "bank-listen-detail-4",
      kind: "listening",
      clips: [
        { who: "M", text: "For Friday, read pages twelve through nineteen. Skip the glossary." },
        { who: "W", text: "Is the chart on page fifteen included?" },
        { who: "M", text: "Yes. Skip only the glossary at the back." },
        { who: "N", text: "What are students told to skip?" }
      ],
      stem: "What are students told to skip?",
      choices: [
        "Pages twelve through nineteen",
        "The chart on page fifteen",
        "The glossary at the back",
        "Every page after page twelve"
      ],
      answer: 2,
      explanation: "He assigns pages twelve through nineteen, includes the chart, and says to skip only the glossary. The page range is required reading, not the part to skip."
    }
  ]);

  push("listening-inference", [
    {
      id: "bank-listen-inf-1",
      kind: "listening",
      clips: [
        { who: "W", text: "The sky is clear, so I left my umbrella in the room." },
        { who: "M", text: "The forecast still has storms at four, and your lab ends at four ten. The walk back has no cover." },
        { who: "W", text: "Then a clear sky now does not mean a dry walk later." },
        { who: "N", text: "What does the woman imply?" }
      ],
      stem: "What does the woman imply?",
      choices: [
        "She may still need the umbrella this afternoon",
        "The lab has been moved indoors because of rain",
        "The man should cancel his four o'clock class",
        "Storms are no longer in the forecast"
      ],
      answer: 0,
      explanation: "She connects his forecast with her own walk and concludes that clear weather now will not keep her dry later. That implies the umbrella she left behind may still be needed."
    },
    {
      id: "bank-listen-inf-2",
      kind: "listening",
      clips: [
        { who: "M", text: "The quiet floor is full, and our group has six people." },
        { who: "W", text: "Six people will not fit in one carrel. Room 12 downstairs is empty until eight." },
        { who: "M", text: "Then we should stop hunting for a carrel." },
        { who: "N", text: "What does the man imply?" }
      ],
      stem: "What does the man imply?",
      choices: [
        "The group should keep waiting on the quiet floor",
        "Room 12 is too small for six people",
        "They should use the empty classroom instead of a carrel",
        "The library closes at eight"
      ],
      answer: 2,
      explanation: "She offers empty Room 12 because a carrel cannot hold six people. He then says to stop hunting for a carrel, which implies they will take the room she named."
    },
    {
      id: "bank-listen-inf-3",
      kind: "listening",
      clips: [
        { who: "W", text: "The only copy of the article is on reserve, so I cannot take it home." },
        { who: "M", text: "Reserve loans last two hours. You could copy the charts and read the rest here." },
        { who: "W", text: "If it cannot leave the building, I will finish the notes before dinner." },
        { who: "N", text: "What does the woman imply?" }
      ],
      stem: "What does the woman imply?",
      choices: [
        "She will stay and take notes rather than leave with the article",
        "She already has a copy at home",
        "Dinner will be served in the reserve room",
        "Two hours is longer than she needs"
      ],
      answer: 0,
      explanation: "She cannot remove the article, and she says she will finish the notes before dinner. That implies she will remain in the library to do the work."
    },
    {
      id: "bank-listen-inf-4",
      kind: "listening",
      clips: [
        { who: "M", text: "The machine took my card and did not give me the sandwich." },
        { who: "W", text: "Refunds from that machine take two days, and you said you have no cash." },
        { who: "M", text: "Then lunch today has to come from somewhere else." },
        { who: "N", text: "What does the man imply?" }
      ],
      stem: "What does the man imply?",
      choices: [
        "The refund will buy his lunch today",
        "He no longer wants to eat",
        "The machine will return the card in two hours",
        "He still needs another way to get lunch today"
      ],
      answer: 3,
      explanation: "The refund takes two days and he has no cash, so he says lunch today must come from somewhere else. He is not expecting the refund in time for this meal."
    }
  ]);

  push("listening-purpose", [
    {
      id: "bank-listen-purp-1",
      kind: "listening",
      clips: [
        { who: "W", text: "I set my calculator down in the lab, and it was gone when I came back." },
        { who: "M", text: "The lost-and-found tray is at the stockroom window. They log calculators every afternoon." },
        { who: "W", text: "I did not know about the tray. I will look there before I buy another." },
        { who: "N", text: "Why does the man mention the lost-and-found tray?" }
      ],
      stem: "Why does the man mention the lost-and-found tray?",
      choices: [
        "To tell her where the missing calculator might be",
        "To ask her to work at the stockroom",
        "To say that calculators are never logged",
        "To borrow her calculator for his own lab"
      ],
      answer: 0,
      explanation: "She has lost a calculator. He names the tray that logs calculators, and she plans to check it before buying a new one. The purpose is a place to look."
    },
    {
      id: "bank-listen-purp-2",
      kind: "listening",
      clips: [
        { who: "M", text: "I cannot use my notes on Friday's quiz, right?" },
        { who: "W", text: "It is an open-book quiz. The syllabus says notes and the textbook are allowed." },
        { who: "M", text: "I was using the closed-book rule from last semester." },
        { who: "N", text: "Why does the woman mention the syllabus?" }
      ],
      stem: "Why does the woman mention the syllabus?",
      choices: [
        "To assign extra pages for Friday",
        "To correct his belief that notes are forbidden",
        "To say the quiz has been canceled",
        "To compare two textbooks"
      ],
      answer: 1,
      explanation: "He thinks notes are not allowed. She cites the syllabus to show that notes and the textbook are allowed. The syllabus is her evidence for the correction."
    },
    {
      id: "bank-listen-purp-3",
      kind: "listening",
      clips: [
        { who: "W", text: "I will meet you at the front door of the art building at six thirty." },
        { who: "M", text: "The front door locks at six. Use the back door by the loading ramp." },
        { who: "W", text: "Thanks. I would have been standing outside." },
        { who: "N", text: "Why does the man mention the back door?" }
      ],
      stem: "Why does the man mention the back door?",
      choices: [
        "Because the front door will already be locked",
        "Because the loading ramp is closed all day",
        "Because he wants to cancel the meeting",
        "Because the art building has no front door"
      ],
      answer: 0,
      explanation: "She plans to use the front door at 6:30, and he says that door locks at 6. The back door is the entrance that will still work."
    },
    {
      id: "bank-listen-purp-4",
      kind: "listening",
      clips: [
        { who: "M", text: "The bookstore wants eighty dollars for the new edition." },
        { who: "W", text: "The used copy on the course shelf is thirty dollars, and the professor said the page numbers match." },
        { who: "M", text: "Thirty is much easier to manage." },
        { who: "N", text: "Why does the woman mention the used copy?" }
      ],
      stem: "Why does the woman mention the used copy?",
      choices: [
        "To warn him that the page numbers differ",
        "To suggest a cheaper book that still fits the course",
        "To say the professor banned used books",
        "To ask him for eighty dollars"
      ],
      answer: 1,
      explanation: "He objects to the eighty-dollar price. She offers a thirty-dollar used copy whose pages match, so the purpose is a cheaper acceptable option."
    }
  ]);

  push("listening-idiom", [
    {
      id: "bank-listen-idiom-1",
      kind: "listening",
      clips: [
        { who: "W", text: "I need a graphing calculator before the exam." },
        { who: "M", text: "The campus store wants an arm and a leg for that model. The student sale online is half as much." },
        { who: "N", text: "What does the man mean?" }
      ],
      stem: "What does the man mean?",
      choices: [
        "The campus store price is extremely high",
        "The calculator is sold only in pairs",
        "The online sale has already ended",
        "He will lend her the money interest-free"
      ],
      answer: 0,
      explanation: "An arm and a leg means an excessively high price. He contrasts that store price with an online sale that costs half as much."
    },
    {
      id: "bank-listen-idiom-2",
      kind: "listening",
      clips: [
        { who: "M", text: "I signed up for five courses and a night job." },
        { who: "W", text: "You may have bitten off more than you can chew. Last term three courses already filled your evenings." },
        { who: "N", text: "What does the woman mean?" }
      ],
      stem: "What does the woman mean?",
      choices: [
        "He should take a cooking class",
        "He has taken on more work than he can manage",
        "Three courses will be easier than five",
        "The night job pays very well"
      ],
      answer: 1,
      explanation: "Bite off more than you can chew means accept more than you can handle. She supports it by reminding him that three courses already filled his evenings."
    },
    {
      id: "bank-listen-idiom-3",
      kind: "listening",
      clips: [
        { who: "W", text: "The model is due tomorrow, and the joints are still loose." },
        { who: "M", text: "Do not cut corners on the glue. The last group lost points when a joint popped open." },
        { who: "N", text: "What does the man mean by cut corners?" }
      ],
      stem: "What does the man mean by cut corners?",
      choices: [
        "Trim the wooden edges of the model",
        "Skip a necessary step in order to finish faster",
        "Ask the last group for their glue",
        "Turn the model in a day early"
      ],
      answer: 1,
      explanation: "Cut corners means leave out proper work to save time. He applies it to the glue and mentions a joint that failed, so he is warning her not to rush that step."
    },
    {
      id: "bank-listen-idiom-4",
      kind: "listening",
      clips: [
        { who: "M", text: "I want the slides to be mostly charts. Nina wants mostly photographs." },
        { who: "W", text: "So the two of you do not see eye to eye on the visuals." },
        { who: "M", text: "Not yet. We meet at five to pick one approach." },
        { who: "N", text: "What does the woman mean?" }
      ],
      stem: "What does the woman mean?",
      choices: [
        "Both people want the same kind of slide",
        "Nina cannot see the photographs clearly",
        "The two people disagree about the visuals",
        "The meeting at five has been canceled"
      ],
      answer: 2,
      explanation: "See eye to eye means agree. She says they do not, after hearing that he wants charts and Nina wants photographs. The five o'clock meeting is an attempt to settle that disagreement."
    }
  ]);

  push("listening-prediction", [
    {
      id: "bank-listen-pred-1",
      kind: "listening",
      clips: [
        { who: "W", text: "Our group reserved the seminar room for seven, but the board now shows another class in it." },
        { who: "M", text: "The lounge is open, and the table there seats four." },
        { who: "W", text: "I will text the others to come to the lounge instead." },
        { who: "N", text: "What will the woman probably do next?" }
      ],
      stem: "What will the woman probably do next?",
      choices: [
        "Text the group about meeting in the lounge",
        "Attend the other class in the seminar room",
        "Cancel the project",
        "Ask the board to remove the lounge"
      ],
      answer: 0,
      explanation: "The seminar room is taken, the man suggests the lounge, and she says she will text the others to come there. That message is the next action."
    },
    {
      id: "bank-listen-pred-2",
      kind: "listening",
      clips: [
        { who: "M", text: "Coach posted that anyone who misses practice must email her before noon." },
        { who: "W", text: "I have a clinic visit at nine, so I will miss the morning session." },
        { who: "M", text: "Then send the note as soon as you are out." },
        { who: "W", text: "I will send it before lecture." },
        { who: "N", text: "What will the woman probably do?" }
      ],
      stem: "What will the woman probably do?",
      choices: [
        "Skip the email because the visit is medical",
        "Email the coach about the missed practice",
        "Ask the man to attend practice for her",
        "Move the lecture to nine"
      ],
      answer: 1,
      explanation: "She will miss practice because of a clinic visit, and she says she will send the required email before lecture. The man has just reminded her of the coach's rule."
    },
    {
      id: "bank-listen-pred-3",
      kind: "listening",
      clips: [
        { who: "W", text: "The equipment window closes at four, and it is three forty now." },
        { who: "M", text: "The soil kit is still in my bag. A late return costs points." },
        { who: "W", text: "The window is down the hall on the left." },
        { who: "M", text: "I am going straight there." },
        { who: "N", text: "What will the man probably do next?" }
      ],
      stem: "What will the man probably do next?",
      choices: [
        "Return the soil kit before the window closes",
        "Leave the kit in his bag until tomorrow",
        "Buy a new kit at the bookstore",
        "Ask the woman to take the points for him"
      ],
      answer: 0,
      explanation: "The window closes in twenty minutes, a late return costs points, and he says he is going straight there. He is about to return the kit."
    },
    {
      id: "bank-listen-pred-4",
      kind: "listening",
      clips: [
        { who: "M", text: "The two thirty bus is full, and people are standing in the aisle." },
        { who: "W", text: "The two fifteen is still at the curb, and I can see empty seats." },
        { who: "M", text: "Then we should board before it leaves." },
        { who: "W", text: "I have my pass. Let's go." },
        { who: "N", text: "What will the speakers probably do next?" }
      ],
      stem: "What will the speakers probably do next?",
      choices: [
        "Wait for a later empty bus",
        "Stand in the aisle of the two thirty bus",
        "Board the earlier bus",
        "Return their passes at the station"
      ],
      answer: 2,
      explanation: "The later bus is full. She sees empty seats on the earlier bus, he says to board, and she agrees. They are about to get on the two fifteen."
    }
  ]);

  push("reading-main-idea", [
    {
      id: "bank-read-main-1",
      kind: "reading",
      paragraphs: ["A tree adds a layer of wood each growing season, and in many climates that layer shows as a ring. A wide ring usually means a kind year, with enough rain and a long warm stretch. A narrow ring often means drought, cold, or insects slowed the growth. The rings sit in order, so a thin core from a living tree can be read as a timeline. Researchers match that sequence in older beams to push the record backward. The aim is not to admire the pattern. It is to recover weather from years when nobody wrote the rainfall down."],
      stem: "What is the paragraph mainly about?",
      choices: [
        "Why insects always produce the widest rings",
        "How tree rings can preserve a year-by-year weather record",
        "How to cut a beam for use in a new building",
        "Why rainfall was never written down"
      ],
      answer: 1,
      explanation: "The paragraph links ring width to growing conditions and then says the aim is to recover weather from years without written rainfall. The rings are a record, not a building method."
    },
    {
      id: "bank-read-main-2",
      kind: "reading",
      paragraphs: ["A museum object does not explain itself. A coin, a cracked bowl, or a faded coat can sit in a case and still leave a visitor guessing. The card beside the case has a small job. It names the object, gives a place and a date, and adds one fact that shows why it is on view. A useful card does not retell a whole culture or hide the object behind a long essay. Writers shape it for someone who stops for less than a minute. The card is part of the exhibit, not a substitute for looking."],
      stem: "What is the main point of the paragraph?",
      choices: [
        "Museum cards should be long essays about an entire culture",
        "Visitors should ignore the object and read only the card",
        "A short card helps a visitor understand an object without replacing the act of looking",
        "Cracked bowls are the only objects that need labels"
      ],
      answer: 2,
      explanation: "The paragraph gives the card three limited jobs and ends by saying it is part of the exhibit, not a substitute for looking. A long essay is what a useful card avoids."
    },
    {
      id: "bank-read-main-3",
      kind: "reading",
      paragraphs: ["Languages rarely stay inside a fence. When people trade, move, or study together, words travel with them. Over many centuries English picked up terms for food, law, music, and science from other languages. A borrowed word is not a sign that a language is weak. It is evidence of contact. Sometimes the new word names a thing that arrived with it, such as a tool or a dish. Sometimes it stands beside an older word and takes on a narrower meaning. Vocabulary, in that sense, records relationships among communities, not only lists of objects."],
      stem: "What is the paragraph mainly about?",
      choices: [
        "Why English has no words for food or law",
        "How borrowed words record contact between communities",
        "Why a narrow meaning makes a language weak",
        "How to stop words from traveling"
      ],
      answer: 1,
      explanation: "The paragraph says borrowed words are evidence of contact and that vocabulary records relationships among communities. It rejects the idea that borrowing shows weakness."
    }
  ]);

  push("reading-detail", [
    {
      id: "bank-read-detail-1",
      kind: "reading",
      paragraphs: ["Peat bogs can keep fragile objects for centuries. The water is acidic and low in oxygen, so the bacteria that usually rot leather, wood, and cloth grow poorly. A shoe lost in a bog may keep its stitching long after a shoe in ordinary soil has vanished. Diggers have recovered wooden wheels, woven bags, and loaves from European bogs. The protection is selective. Bone often dissolves in the acid, while skin and leather may remain. A bog find is not a complete picture of daily life. It is the subset of materials this odd water happens to spare."],
      stem: "According to the paragraph, why do leather and wood often last in a bog?",
      choices: [
        "The water is acidic and low in oxygen, so decay bacteria grow poorly",
        "Diggers coat each object with fresh soil",
        "Bone is the material that survives best",
        "Ordinary soil preserves stitching better than bog water does"
      ],
      answer: 0,
      explanation: "The water is acidic and low in oxygen, and the bacteria that rot leather, wood, and cloth grow poorly there. Bone often dissolves, so it is not the best survivor, and ordinary soil is the place where a shoe vanishes."
    },
    {
      id: "bank-read-detail-2",
      kind: "reading",
      paragraphs: ["A simple sundial tells time by a shadow. A raised edge, the gnomon, casts that shadow across marks on a flat plate. As the sun seems to cross the sky, the shadow swings, and the marks turn its position into hours. The plate must line up with the local north-south line, or the shadow can point at the wrong mark even at noon. A sundial also fails where a clock does not. Clouds and night make it useless, and marks that are right at one latitude are slightly wrong at another. The tool reads the sun and has no motor."],
      stem: "What can happen if the plate is not lined up with the north-south line?",
      choices: [
        "The sundial gains an inner motor",
        "The shadow can indicate the wrong hour even at noon",
        "The marks become correct at every latitude",
        "Night no longer affects the reading"
      ],
      answer: 1,
      explanation: "The paragraph says that if the plate is not lined up with the local north-south line, the shadow can point at the wrong mark even at noon. The lack of a motor and the problem of night are separate limits."
    },
    {
      id: "bank-read-detail-3",
      kind: "reading",
      paragraphs: ["In autumn many broad leaves stop making the green pigment that hid other colors all summer. As the green fades, yellow and orange pigments already in the leaf become visible. Red is different. Some trees make new red pigment in the fall, especially when days are bright and nights are cold. The change shows that the tree is sealing the leaf off before it drops. It is not frost paint. A warm rainy week can slow the show, and an early hard freeze can end it by killing the leaf before the colors fully appear."],
      stem: "According to the paragraph, how is red different from yellow and orange?",
      choices: [
        "Red was hidden in the leaf all summer, just as yellow was",
        "Red is painted onto the leaf by frost",
        "Some trees make new red pigment in the fall, while yellow and orange were already there",
        "Red appears only after a hard freeze has killed the leaf"
      ],
      answer: 2,
      explanation: "Yellow and orange pigments were already in the leaf and become visible as green fades. Red is different because some trees make new red pigment in the fall. Frost is explicitly not the cause."
    }
  ]);

  push("reading-inference", [
    {
      id: "bank-read-inf-1",
      kind: "reading",
      paragraphs: ["The public library charges a small fine for each day a book is overdue, but the charge stops once it equals the cost of replacing the book. After that, an adult account stays blocked until the person pays or returns the item. Staff say the cap keeps a forgotten book from becoming a debt far beyond the object. Children's cards are gentler. A fine there does not block borrowing, though repeated losses can lead to a talk with a parent. The rules try to get books back without turning one mistake into a reason to stop reading."],
      stem: "What can be inferred about an adult fine that has reached the price of the book?",
      choices: [
        "It will keep growing until the book is found",
        "It will not grow further, but borrowing stays blocked until the person pays or returns the book",
        "The library erases it because the reader is an adult",
        "It is treated more gently than a fine on a child's card"
      ],
      answer: 1,
      explanation: "The charge stops once it equals replacement cost, and an adult account then stays blocked until payment or return. Children's cards are the gentler case, so the adult fine is not erased and is not the gentler one."
    },
    {
      id: "bank-read-inf-2",
      kind: "reading",
      paragraphs: ["The community orchestra rehearses a new symphony in sections before playing it straight through. Strings meet on Monday, winds on Tuesday, and the full group only on Thursday. The conductor says the split saves time, because a violin problem should not leave twenty brass players sitting in silence. Visitors sometimes assume Thursday is the day that matters and Mondays are optional. The players describe the opposite. By Thursday the hard passages should already be familiar. The full rehearsal is for entries, balance, and tempo, not for learning the notes from the start."],
      stem: "What can be inferred about a difficult violin passage?",
      choices: [
        "It is supposed to be learned at the Monday string rehearsal, before the full group meets",
        "It can be ignored until the brass players arrive",
        "It is taught for the first time on Thursday",
        "Visitors are expected to play it with the orchestra"
      ],
      answer: 0,
      explanation: "Strings meet on Monday, and by Thursday the hard passages should already be familiar. A violin problem is therefore meant to be handled before the full rehearsal, which is for entries, balance, and tempo."
    },
    {
      id: "bank-read-inf-3",
      kind: "reading",
      paragraphs: ["The dining hall puts fruit peels, coffee grounds, and leftover rice in marked bins, and it keeps plastic forks and glossy cups out of those bins. The bins go to a site that turns food scraps into soil. The machines cannot sort out plastic, and glossy coatings do not break down in that process. Students who are unsure are told to use the trash rather than guess. One stray fork can cause a whole load to be turned away. The signs above the bins are short and strict for that reason."],
      stem: "What does the paragraph suggest if someone cannot tell whether a cup belongs in the marked bin?",
      choices: [
        "Guessing in favor of the bin is safer than using the trash",
        "The machines will remove a glossy cup later, so the choice does not matter",
        "The safer choice is the trash, because one wrong item can get the whole load rejected",
        "Coffee grounds are also supposed to go in the trash"
      ],
      answer: 2,
      explanation: "Unsure students are told to use the trash rather than guess, and one stray fork can cause a whole load to be turned away. The machines cannot sort out plastic, so a wrong guess is costly."
    }
  ]);

  push("reading-vocab", [
    {
      id: "bank-read-vocab-1",
      kind: "reading",
      paragraphs: ["Field notes called the nesting colony sparse along the eastern shore. Volunteers walked the full beach and found only a few nests, with long empty stretches between them. The western shore was crowded, and the counters had to move slowly so they would not step on eggs. A later summary replaced the description with counts: six nests on the east side and forty-one on the west. Nothing in the notes suggests the eastern birds were brighter or newly arrived. The contrast is about how thinly the nests were spread across the sand."],
      stem: "The word \"sparse\" in the paragraph is closest in meaning to",
      choices: ["thinly scattered", "brightly colored", "newly arrived", "carefully hidden"],
      answer: 0,
      explanation: "The eastern shore had only a few nests with long empty stretches, against forty-one crowded nests on the west. Sparse describes that thin spread. The notes reject brighter color and recent arrival."
    },
    {
      id: "bank-read-vocab-2",
      kind: "reading",
      paragraphs: ["The archivist was reluctant to bring the old map into the reading room. She agreed only after the student put on cotton gloves and promised to keep the sheet flat. Even then she stayed beside the table and stopped a pencil from touching the lines. Her hesitation came from the map's condition. The edges were brittle, and a new fold could become a tear. She was able to fetch the map, and she did. What she resisted was casual handling, not the request to look."],
      stem: "The word \"reluctant\" in the paragraph is closest in meaning to",
      choices: ["eager", "unable", "required", "unwilling"],
      answer: 3,
      explanation: "She hesitated, set conditions, and resisted casual handling, which is unwillingness. She was able to fetch the map and did so, so unable does not fit, and she was not eager."
    },
    {
      id: "bank-read-vocab-3",
      kind: "reading",
      paragraphs: ["The noon seminar began as a small trial. Twenty students met once a week in a borrowed classroom, with no money for posters and no course credit. Two years later the same meeting filled a lecture hall and carried a waiting list. People who saw only the later crowds sometimes assumed the program had been large from the first week. The early attendance sheet, with its twenty names and its borrowed room, shows how limited the start really was. The growth came after the trial, not before it."],
      stem: "The word \"trial\" in the paragraph is closest in meaning to",
      choices: ["a courtroom case", "an experimental start", "a final exam", "a heavy punishment"],
      answer: 1,
      explanation: "The trial is the small beginning: twenty students, a borrowed room, and no credit, before later growth. Courtroom case and punishment are other meanings that this context does not support."
    }
  ]);

  push("reading-reference", [
    {
      id: "bank-read-ref-1",
      kind: "reading",
      paragraphs: ["Costume students built a set of paper masks for the spring play. Those masks sit on a high shelf because a stack would crease them. After opening night the director asked to keep them for the summer class. The wooden masks from the previous year are locked in another room, and the director never included that older set in the request. A stage manager checks the paper set for tears before it goes back on the shelf. The summer class will use the light masks, not the heavy wooden ones."],
      stem: "The word \"them\" in the sentence \"the director asked to keep them for the summer class\" refers to",
      choices: ["the costume students", "the paper masks", "the wooden masks from the previous year", "the tears in the paper"],
      answer: 1,
      explanation: "Those masks names the paper masks, and a stack would crease them. The next them continues that set. The wooden masks are mentioned later as the set the director did not include."
    },
    {
      id: "bank-read-ref-2",
      kind: "reading",
      paragraphs: ["Some tutors read a student's draft aloud before they comment on it. This practice slows the meeting, but it reveals sentences that look fine on the page and sound confusing when spoken. The tutor then asks the writer to revise those sentences first. Silent correction of commas comes only after that reading. The reading is optional. A student who would rather talk through the argument can say so, and the tutor will switch. The choice belongs to the writer, not to a fixed script."],
      stem: "The phrase \"This practice\" refers to",
      choices: [
        "correcting commas in silence",
        "reading a draft aloud before commenting on it",
        "asking the writer to follow a fixed script",
        "talking through the argument instead of reading"
      ],
      answer: 1,
      explanation: "The first sentence describes tutors who read a draft aloud before they comment. This practice points back to that action. Silent comma correction comes only afterward, so it is not the practice just named."
    },
    {
      id: "bank-read-ref-3",
      kind: "reading",
      paragraphs: ["The observatory offers a short tour and a long tour. The former lasts twenty minutes and stays on the ground floor, where visitors see photographs and a model of the dome. The latter climbs to the telescope and takes a full hour. Families with small children usually choose the shorter visit, because the stairs are steep and the dome can be cold. Tickets for both tours are free on the first Thursday of the month. A visitor who wants the telescope has to pick the longer option on purpose."],
      stem: "The phrase \"The former\" refers to",
      choices: ["the long tour", "the telescope", "the short tour", "the first Thursday of the month"],
      answer: 2,
      explanation: "The sentence before names a short tour and a long tour, in that order. The former means the first of those two, and the details match: twenty minutes on the ground floor. The latter is the long tour that climbs to the telescope."
    }
  ]);
})();

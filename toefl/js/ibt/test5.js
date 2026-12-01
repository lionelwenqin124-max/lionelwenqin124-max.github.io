(function () {
  var B = globalThis.TOEFL_BUILD;
  globalThis.TOEFL.ibt.push({
    id: "ibt-5",
    name: "iBT Practice Test 5",
    blurb: "A writing-center schedule, how sinkholes form, and a professor's advice on recalling ideas instead of only rereading.",
    reading: {
      router: [
        B.ctw(
          "ibt5-r-ctw1",
          "The campus writing center helps students with essays, reports, and presentations.",
          "Visitors book appointments inside the library and bring printed drafts plus assignment sheets from their courses each week before Friday morning."
        ),
        B.daily("ibt5-r-s1", "schedule", "Writing Center Hours", {
          kicker: "Library, second floor",
          rows: [
            ["Monday to Thursday", "10:00 a.m. to 7:00 p.m."],
            ["Friday", "10:00 a.m. to 2:00 p.m."],
            ["Sunday before finals", "1:00 p.m. to 5:00 p.m."],
            ["Session length", "30 minutes"]
          ],
          body: "Book a tutor online with your student account. Bring your assignment sheet and a draft. Tutors can discuss organization, evidence, and citations. They will not write the paper for you. If you arrive more than ten minutes late, the session may be shortened."
        }, [
          ["ibt5-r-s1q1", "reading-main-idea", "What is the schedule mainly telling students?", [
            "When the writing center is open and how a tutoring session works",
            "How to apply for a job as a librarian",
            "Which courses do not require written papers",
            "Why the library will close on Friday"
          ], 0, "The schedule gives the hours, the session length, and the basic rules for a visit."],
          ["ibt5-r-s1q2", "reading-detail", "How long is a normal session?", [
            "30 minutes",
            "10 minutes",
            "Two hours",
            "The whole afternoon"
          ], 0, "The schedule lists the session length as 30 minutes."],
          ["ibt5-r-s1q3", "reading-inference", "A student who arrives fifteen minutes late should expect that", [
            "the session may be shorter than thirty minutes",
            "the tutor will write the paper",
            "Sunday hours are available every week",
            "no draft is needed"
          ], 0, "The schedule says a session may be shortened if a student is more than ten minutes late."]
        ]),
        B.daily("ibt5-r-e1", "email", "Session confirmation", {
          kicker: "Email",
          rows: [
            ["To", "Jordan Lee"],
            ["From", "Writing Center"],
            ["Subject", "Tutor on Wednesday at 11:00 a.m."]
          ],
          body: "Your thirty-minute session is confirmed for Wednesday at 11:00 a.m. in room 4. Please upload your draft tonight and bring a printed copy with the assignment sheet. Tell the tutor at the start if you want to focus on the middle section. The tutor will ask questions and will not rewrite the essay."
        }, [
          ["ibt5-r-e1q1", "reading-detail", "What should Jordan do before the session?", [
            "Upload the draft and bring a printed copy with the assignment sheet",
            "Rewrite the essay for the tutor",
            "Move the session to room 11",
            "Focus only on grammar during the night"
          ], 0, "The email says to upload the draft tonight and bring a printed copy plus the assignment sheet."],
          ["ibt5-r-e1q2", "reading-vocab", "In the email, the word \"confirmed\" is closest in meaning to", [
            "set and agreed",
            "canceled without notice",
            "written by the tutor",
            "moved to another week"
          ], 0, "A confirmed session is one that has been officially set."]
        ]),
        B.academic("ibt5-r-ac1", "How Sinkholes Form", [
          "A sinkhole is a hole that opens when the ground surface falls into a space below. Many sinkholes occur where the rock is limestone. Rainwater is slightly acidic, and it slowly dissolves that rock as it seeps through cracks. Over time the water leaves underground cavities. Soil above a cavity may rest there for years, held by a thin roof of earth. If the roof gets too weak, or if heavy rain adds weight, the surface can drop suddenly.",
          "Some sinkholes are slow, bowl-shaped dips in a field, a lawn, or a road. A leaning tree, a crooked fence, or a round pond with no stream can be an early clue. People also raise the risk. Pumping groundwater removes water that had helped support the ground. That water had been pressing upward on the soil. A leaking pipe can soften the cover, and a heavy building can add too much stress.",
          "Towns on limestone often map the risky ground and check drains after big storms. Filling a shallow dip may be enough when the rock below is sound. A deep hole needs an engineer, because dumping soil into a cavity without finding its size can hide the danger. Knowing how water and rock interact helps a resident judge whether a dip is only a puddle or a warning."
        ], [
          ["ibt5-r-ac1q1", "reading-main-idea", "What is the passage mainly about?", [
            "How sinkholes develop and how people can make them more likely",
            "How engineers design limestone buildings",
            "Why every round pond is safe to swim in",
            "How towns move after a single storm"
          ], 0, "The passage explains the collapse of ground over dissolved limestone and the human actions that add risk."],
          ["ibt5-r-ac1q2", "reading-detail", "What does slightly acidic rainwater do to limestone?", [
            "It slowly dissolves the rock as it moves through cracks.",
            "It turns the rock into clay overnight.",
            "It makes the surface stronger after every storm.",
            "It fills every cavity with solid stone."
          ], 0, "The first paragraph says rainwater dissolves limestone as it seeps through cracks."],
          ["ibt5-r-ac1q3", "reading-vocab", "The word \"cavities\" is closest in meaning to", [
            "hollow spaces",
            "thick roofs",
            "surface ponds",
            "heavy buildings"
          ], 0, "The water dissolves rock and leaves underground cavities, meaning empty spaces."],
          ["ibt5-r-ac1q4", "reading-reference", "The phrase \"That water\" in the sentence \"That water had been pressing upward on the soil\" refers to", [
            "the groundwater that pumping removed",
            "the rain that fell in the latest storm",
            "the water in a round pond",
            "the soil roof itself"
          ], 0, "The previous sentence says pumping removes groundwater that had helped support the ground. That water is the groundwater."],
          ["ibt5-r-ac1q5", "reading-inference", "What can be inferred about continued pumping under a limestone neighborhood?", [
            "It can raise the chance of a collapse even when no new rain is falling.",
            "It removes the need to map risky ground.",
            "It makes a heavy building safer.",
            "It fills hidden cavities with solid rock."
          ], 0, "Pumping takes away water that had been holding the ground up, so the risk can rise without a new rainstorm."]
        ])
      ],
      lower: [
        B.ctw(
          "ibt5-r-ctw2",
          "Drop-in hours at the writing center are posted beside the library entrance.",
          "Students without any appointment can still consult peer tutors during quiet afternoon periods every Monday through Thursday before evening classes begin."
        ),
        B.daily("ibt5-r-n1", "notice", "Thesis Workshop Moved", {
          kicker: "Writing center notice",
          rows: [
            ["New time", "Monday at 4:00 p.m."],
            ["Place", "Library room 12"],
            ["Friday session", "Canceled because the room is being painted"]
          ],
          body: "Students who already registered do not need to sign up again. If you did not register, you may take an empty seat. Bring one sentence that you believe states your thesis. The workshop will last about forty-five minutes."
        }, [
          ["ibt5-r-n1q1", "reading-main-idea", "What is the notice mainly announcing?", [
            "The thesis workshop has a new day, time, and room.",
            "The writing center will close for the semester.",
            "Students must repaint library room 12.",
            "Registration for every workshop is now required."
          ], 0, "The notice moves the Friday workshop to Monday at 4:00 p.m. in room 12."],
          ["ibt5-r-n1q2", "reading-detail", "Why was the Friday session canceled?", [
            "The room is being painted.",
            "No students registered.",
            "The tutor is out of town.",
            "The workshop became a full course."
          ], 0, "The Friday line says the session was canceled because the room is being painted."],
          ["ibt5-r-n1q3", "reading-vocab", "In the notice, the word \"thesis\" is closest in meaning to", [
            "the main claim of a paper",
            "the paint used in the room",
            "a seat that is still empty",
            "the time a workshop ends"
          ], 0, "Students are told to bring a sentence that states the thesis, meaning the paper's main point."]
        ]),
        B.daily("ibt5-r-m1", "messages", "Front desk messages", {
          kicker: "Text messages",
          messages: [
            { from: "Noah", text: "I missed my noon tutoring session. Can I still come this afternoon?" },
            { from: "Writing Desk", text: "This afternoon is full. The next open time is Thursday at 9:00 a.m." },
            { from: "Noah", text: "I will take Thursday. Do I need to book it online?" },
            { from: "Writing Desk", text: "Yes. Reserve it within one hour, or the system will offer it to someone else." }
          ]
        }, [
          ["ibt5-r-m1q1", "reading-detail", "When is the next open tutoring time?", [
            "Thursday at 9:00 a.m.",
            "This afternoon at noon",
            "Friday at one hour past closing",
            "There is no open time"
          ], 0, "The desk says this afternoon is full and the next open time is Thursday at 9:00 a.m."],
          ["ibt5-r-m1q2", "reading-inference", "What will happen if Noah waits more than an hour to reserve Thursday?", [
            "The time may be given to another student.",
            "The desk will hold the time until Friday.",
            "His noon session will be restored.",
            "He will not need an online booking."
          ], 0, "The desk says that after one hour the system will offer the time to someone else."]
        ])
      ],
      upper: [
        B.ctw(
          "ibt5-r-ctw3",
          "Metal bridges change length a little when the temperature swings.",
          "Engineers leave narrow expansion joints between long sections because summer heat would lengthen their roadway without bending nearby supports very much."
        ),
        B.academic("ibt5-r-ac2", "A Professor's Advice on Remembering What You Read", [
          "Professor Elena Ortiz tells her history students to close their notes and remember the lecture before they look at it again. She is describing retrieval practice, which means bringing ideas back from memory. Rereading means looking at the same page another time. Rereading feels smooth, because the words are already visible, and that ease can make a chapter seem learned. Recall is slower and more effortful. A search of memory, even a failed one, can strengthen the path to a fact, so a later try is more likely to succeed.",
          "After class, Ortiz wants each student to write three questions and answer them with the notes shut. Only then should the student open the notes and correct mistakes. She warns that highlighting a page, or reading it again the night before an exam, mostly builds familiarity. Familiarity is not the same as explaining an idea on a blank sheet. Students who recall a day later and again a week later usually keep more of the course than students who only reread.",
          "Reading is still necessary. A careful first reading supplies the knowledge that later recall can use. This first reading does not replace the later work of remembering. The key is the order: understand the page first, then practice pulling the ideas out without looking."
        ], [
          ["ibt5-r-ac2q1", "reading-main-idea", "What is the passage mainly arguing?", [
            "Recalling ideas from memory builds stronger learning than rereading alone.",
            "Highlighting is the best way to prepare for a history exam.",
            "Students should never read a chapter more than once.",
            "Failed attempts to remember erase the original fact."
          ], 0, "Ortiz tells students to recall before they reread, because recall strengthens memory and rereading mainly feels easy."],
          ["ibt5-r-ac2q2", "reading-detail", "What does Ortiz want students to do after class, before they check their notes?", [
            "Write three questions and answer them from memory",
            "Highlight every paragraph in the textbook",
            "Copy the lecture word for word",
            "Meet the professor the same afternoon"
          ], 0, "She wants three questions answered with the notes shut, and only then a check of the notes."],
          ["ibt5-r-ac2q3", "reading-vocab", "The word \"familiarity\" is closest in meaning to", [
            "a feeling that something is already known",
            "a grade written on the essay",
            "a second copy of the textbook",
            "a meeting with the professor"
          ], 0, "Familiarity is contrasted with being able to explain an idea, so it means the feeling of already knowing it."],
          ["ibt5-r-ac2q4", "reading-reference", "The phrase \"This first reading\" refers to", [
            "a careful reading that supplies knowledge for later recall",
            "the practice of answering three questions",
            "highlighting a page the night before an exam",
            "a failed search of memory"
          ], 0, "The previous sentence introduces a careful first reading, and \"This first reading\" points back to it."],
          ["ibt5-r-ac2q5", "reading-inference", "What would Ortiz most likely tell a student who only highlights the chapter the night before an exam?", [
            "Close the notes and try to answer questions from memory instead.",
            "Highlight the same pages a second time for a better score.",
            "Skip the first reading because it wastes time.",
            "Treat a smooth rereading as proof that the material is learned."
          ], 0, "She warns that highlighting mostly builds familiarity, and she wants students to recall before they look again."]
        ])
      ]
    },
    listening: {
      router: B.choose([
        ["ibt5-l-ch1", "listening-inference", "W", "Every tutor slot this afternoon is already taken.", [
          "We could look at tomorrow morning instead.",
          "The pool is closed on Thursday.",
          "I paid the tuition bill.",
          "The bus stop moved."
        ], 0, "If today is full, suggesting another time is the fitting response."],
        ["ibt5-l-ch2", "listening-purpose", "M", "Could you show me how to upload a draft to the tutor?", [
          "Open this page and choose your file.",
          "My draft is about music.",
          "The center closes in May.",
          "Upload is the name of a bird."
        ], 0, "He asks how to upload, and the reply gives the steps."],
        ["ibt5-l-ch3", "listening-idiom", "W2", "I am drawing a blank on the first sentence.", [
          "Try writing the body and come back to it.",
          "Use a pencil, not a pen.",
          "The paper is blank, so buy more.",
          "Blankets are in the closet."
        ], 0, "Drawing a blank means being unable to think of something."],
        ["ibt5-l-ch4", "listening-purpose", "M2", "Would you read this paragraph and tell me if the point is clear?", [
          "Sure. Hand me the page.",
          "The point is at the end of the hall.",
          "I do not have a ruler.",
          "Clear water is in the bottle."
        ], 0, "He asks for a reading of the paragraph, and agreeing to look does that."],
        ["ibt5-l-ch5", "listening-inference", "W", "If I do not leave now, I will be late for my tutor.", [
          "Go ahead. We can talk after your session.",
          "The tutor lives off campus.",
          "Late papers get extra credit.",
          "I already ate lunch."
        ], 0, "She needs to leave, so ending the conversation fits."],
        ["ibt5-l-ch6", "listening-idiom", "M", "The conclusion still does not sit right with me.", [
          "Then we should revise that last paragraph.",
          "Please sit in the green chair.",
          "The conclusion is on page two of the book.",
          "Right turns are allowed here."
        ], 0, "Does not sit right means seems unsatisfactory, so revising the ending fits."],
        ["ibt5-l-ch7", "listening-inference", "W", "The printer will not take my card, and my paper is due at noon.", [
          "Try the printer by the reference desk, and go soon.",
          "Noon is a nice time for a walk.",
          "Cards are sold at the bookstore only in fall.",
          "Your paper topic is interesting."
        ], 0, "A failed printer plus a noon deadline means she needs another printer quickly."],
        ["ibt5-l-ch8", "listening-purpose", "M", "Let me know if you want me to look at the citations only.", [
          "Yes, please. The sources are what worry me.",
          "Citations are stored in the science building.",
          "I already looked at the clock.",
          "Only two students came."
        ], 0, "He offers to check citations, and the reply accepts that help."]
      ]).concat([
        B.dialog("ibt5-l-cv1", "conversation", [
          ["N", "Listen to a conversation between a student and a writing-center receptionist."],
          ["W", "Hi, I would like a tutor for a history draft that is due on Monday."],
          ["M", "Monday is close. I have thirty minutes on Wednesday at eleven, or Thursday at nine. Which is better?"],
          ["W", "Wednesday at eleven. Should I send the draft before the session?"],
          ["M", "Yes, please upload it tonight and bring a printed copy plus the assignment sheet. The tutor will not rewrite the paper for you."],
          ["W", "That is fine. I mainly want help with the middle section. It does not support my claim."],
          ["M", "Say that at the start of the session. You will meet in room 4, just past the desk."]
        ], [
          ["ibt5-l-cv1q1", "listening-gist", "Why does the student speak to the receptionist?", [
            "To book a tutor for a history draft",
            "To ask the tutor to rewrite the paper",
            "To change the due date to Thursday",
            "To find a room for a history exam"
          ], 0, "She says she wants a tutor for a history draft due on Monday."],
          ["ibt5-l-cv1q2", "listening-detail", "What should she tell the tutor at the start?", [
            "That she wants help with the middle section",
            "That the paper is already finished",
            "That the session is in room 11",
            "That she needs the tutor to write the claim"
          ], 0, "The receptionist tells her to say at the start that she wants help with the middle section."]
        ]),
        B.dialog("ibt5-l-cv2", "conversation", [
          ["N", "Listen to a conversation between two students."],
          ["M", "Our presentation is on Friday, and we still have not split the speaking parts."],
          ["W", "I can take the causes, if you take the results and the short conclusion. Each of us would talk for about four minutes."],
          ["M", "That works. I am worried the slides are too crowded. The professor said she will stop us if we only read them."],
          ["W", "Then put one idea on each slide and keep the extra detail in our notes. We can practice tomorrow after class."],
          ["M", "Good. I will send you the revised slides tonight, and you can mark anything that is unclear."]
        ], [
          ["ibt5-l-cv2q1", "listening-gist", "What problem are the students trying to solve?", [
            "How to divide and simplify their presentation",
            "How to change the professor's grading scale",
            "Where to hold Friday's class",
            "Which of them will skip the presentation"
          ], 0, "They split the speaking parts and decide how to uncrowd the slides."],
          ["ibt5-l-cv2q2", "listening-detail", "What will the man send tonight?", [
            "The revised slides",
            "A four-minute recording",
            "The professor's notes",
            "A new conclusion for the woman to memorize"
          ], 0, "He says he will send the revised slides tonight."]
        ]),
        B.dialog("ibt5-l-an1", "announcement", [
          ["N", "Listen to an announcement in the library."],
          ["W", "The writing center will add Sunday hours before finals week. Tutors will be available from one to five in the usual room on the second floor. Please book online, and bring a draft. Walk-in visits will be taken only if a tutor is free. Sessions remain thirty minutes."]
        ], [
          ["ibt5-l-an1q1", "listening-gist", "What is the announcement mainly about?", [
            "Extra Sunday tutoring hours before finals",
            "A move of the writing center to the first floor",
            "A longer session time during finals",
            "The end of online booking"
          ], 0, "The speaker says the center will add Sunday hours before finals week."],
          ["ibt5-l-an1q2", "listening-detail", "When will walk-in visits be accepted?", [
            "Only if a tutor is free",
            "Any time without a draft",
            "Only on the first floor",
            "For sessions longer than thirty minutes"
          ], 0, "Walk-ins are taken only if a tutor is free."]
        ]),
        B.dialog("ibt5-l-an2", "announcement", [
          ["N", "Listen to an announcement about library printing."],
          ["M", "Student printing accounts will not accept a card once the balance reaches zero. You can add funds at the circulation desk with cash or a campus card. The desk closes at ten tonight. Papers due tomorrow should be printed early, because the evening line is often long. Library staff cannot change a deadline."]
        ], [
          ["ibt5-l-an2q1", "listening-purpose", "Why does the speaker mention the evening line?", [
            "To explain why students should print early",
            "To say the desk stays open all night",
            "To cancel papers that are due tomorrow",
            "To announce free printing after ten"
          ], 0, "He says to print early because the evening line is often long."],
          ["ibt5-l-an2q2", "listening-detail", "Where can students add printing funds?", [
            "At the circulation desk",
            "At the writing center only",
            "Online after the balance reaches zero",
            "From a librarian who can change a deadline"
          ], 0, "Funds can be added at the circulation desk."]
        ]),
        B.dialog("ibt5-l-tk1", "talk", [
          ["N", "Listen to part of a talk in a writing class."],
          ["W", "An outline is a short plan made before a full draft. It states the main claim and the job of each paragraph. Writers who skip this step often notice, halfway down the page, that two paragraphs say the same thing or that an example has nowhere to go. An outline shows those problems while they are still easy to move. A useful outline is not a full script. A few words are enough for each paragraph: the point, the evidence, and the reason the evidence matters. If you cannot name the reason, the paragraph is not ready. During revision, put the outline next to the draft. When a paragraph matches no line on the plan, the plan was incomplete or the paragraph has wandered. You may cut it, move it, or add a sentence that states its job. The outline is a map, not a cage. Change it if you find a better order. The aim is to choose that order on purpose."]
        ], [
          ["ibt5-l-tk1q1", "listening-gist", "What is the talk mainly about?", [
            "How a short outline helps a writer plan and revise",
            "How to write a full script before doing any research",
            "Why every paragraph should repeat the same point",
            "How teachers grade the length of an outline"
          ], 0, "The speaker describes an outline as a plan that reveals problems early and guides revision."],
          ["ibt5-l-tk1q2", "listening-detail", "What three things should a few words on the outline name?", [
            "The point, the evidence, and the reason the evidence matters",
            "The title, the font, and the page count",
            "The due date, the tutor, and the grade",
            "The introduction, the same introduction, and the title"
          ], 0, "She says each paragraph note should give the point, the evidence, and the reason."],
          ["ibt5-l-tk1q3", "listening-detail", "When is a paragraph not ready, according to the speaker?", [
            "When the writer cannot name why the evidence matters",
            "When the outline is shorter than the draft",
            "When the writer changes the order later",
            "When two paragraphs have different jobs"
          ], 0, "If you cannot name the reason, the paragraph is not ready."],
          ["ibt5-l-tk1q4", "listening-inference", "What would the speaker most likely say about changing an outline during revision?", [
            "It is acceptable if the new order is chosen on purpose.",
            "It means the original draft must be thrown away.",
            "It shows that outlines are not worth making.",
            "It is allowed only before the first paragraph is written."
          ], 0, "She calls the outline a map, not a cage, and says to change it when a better order appears."]
        ])
      ]),
      lower: B.choose([
        ["ibt5-l-ch9", "listening-purpose", "W", "Where do I check in for a writing appointment?", [
          "At the desk just inside the door.",
          "The appointment is about chemistry.",
          "I write every morning.",
          "Check your coat in the hall."
        ], 0, "She asks where to check in, and the reply gives the place."],
        ["ibt5-l-ch10", "listening-inference", "M", "I have the ideas, but I cannot get them into a clear order.", [
          "An outline might help you arrange them.",
          "The order form is at the cafe.",
          "Ideas are not allowed in this room.",
          "Your handwriting is very neat."
        ], 0, "Trouble with order calls for a plan that arranges the ideas."],
        ["ibt5-l-ch11", "listening-idiom", "W2", "Do not beat around the bush in the introduction.", [
          "State your claim early and directly.",
          "There are bushes near the library.",
          "Beat the rug outside.",
          "The bush grows in spring."
        ], 0, "Beat around the bush means avoid the main point."],
        ["ibt5-l-ch12", "listening-purpose", "M2", "Mind if I sit in on the workshop?", [
          "Not at all. There is a seat in the back.",
          "The workshop starts next year.",
          "I mind the store on weekends.",
          "Sitting is bad for your back."
        ], 0, "He asks to attend, and the reply welcomes him."],
        ["ibt5-l-ch13", "listening-inference", "W", "This paragraph repeats the same point three times.", [
          "You could cut two of those sentences.",
          "Three is my favorite number.",
          "Please repeat your name.",
          "The point is on the map."
        ], 0, "Repetition suggests cutting the extra sentences."],
        ["ibt5-l-ch14", "listening-idiom", "M", "I bit off more than I could chew with three papers in one week.", [
          "That is a heavy load. Maybe ask for a new deadline.",
          "The cafeteria serves lunch at noon.",
          "Chew your food slowly.",
          "Three papers fit in one folder."
        ], 0, "Bit off more than one could chew means took on too much work."],
        ["ibt5-l-ch15", "listening-inference", "W", "The tutor can see me at four, but my bus leaves at four ten.", [
          "That does not leave you enough time.",
          "The bus is always late in summer.",
          "Four is an even number.",
          "Your tutor lives on Bus Street."
        ], 0, "Ten minutes is too little for a tutoring session before the bus."]
      ]).concat([
        B.dialog("ibt5-l-cv3", "conversation", [
          ["N", "Listen to a conversation between a student and a tutor."],
          ["M", "I brought my draft, but I only want you to check the citations. The argument is fine."],
          ["W", "I can look at the citations. Before that, may I ask what the assignment told you to prove?"],
          ["M", "It says to explain why the city built the park. My draft mostly describes the trees and the paths."],
          ["W", "Then a reader may not see the explanation yet. We can mark the places where a reason should appear, and still fix the citations after that."],
          ["M", "All right. I did not realize the description was doing so little work. Let us start with those gaps."]
        ], [
          ["ibt5-l-cv3q1", "listening-gist", "What do the student and the tutor decide to do first?", [
            "Mark places where the draft needs a reason",
            "Rewrite every citation before reading the draft",
            "Change the assignment to a description of trees",
            "Remove the park from the paper"
          ], 0, "The tutor suggests marking where a reason should appear, and the student agrees to start there."],
          ["ibt5-l-cv3q2", "listening-detail", "What did the assignment ask the student to do?", [
            "Explain why the city built the park",
            "Count the trees along the paths",
            "Check only the citation format",
            "Describe the park without a claim"
          ], 0, "The student says the assignment says to explain why the city built the park."]
        ]),
        B.dialog("ibt5-l-cv4", "conversation", [
          ["N", "Listen to a conversation between a student and an instructor."],
          ["W", "Professor, my draft is still rough. May I turn it in on Monday instead of Friday?"],
          ["M", "The syllabus gives every student one forty-eight-hour extension if you ask before the due time. Friday noon is the due time."],
          ["W", "I am asking now, on Wednesday. I want to use the writing center on Saturday."],
          ["M", "Then Monday noon is acceptable. Send a short email so I have a record, and do not ask for a second extension on this paper."],
          ["W", "I understand. Thank you. I will email you this afternoon."]
        ], [
          ["ibt5-l-cv4q1", "listening-detail", "When is the new due time?", [
            "Monday noon",
            "Friday noon",
            "Saturday at the writing center",
            "Wednesday afternoon"
          ], 0, "The instructor says Monday noon is acceptable."],
          ["ibt5-l-cv4q2", "listening-purpose", "Why does the instructor ask for an email?", [
            "He wants a record of the extension.",
            "He wants a second extension request.",
            "He wants the full draft attached today.",
            "He wants the writing center to grade the paper."
          ], 0, "He says to send a short email so he has a record."]
        ]),
        B.dialog("ibt5-l-an3", "announcement", [
          ["N", "Listen to an announcement at the writing center."],
          ["M", "Friday's workshop on thesis statements has been moved to Monday at four in library room 12. The Friday room is being painted. If you already registered, you do not need to sign up again. Students who did not register may take an empty seat. Please bring one sentence that you think states your thesis."]
        ], [
          ["ibt5-l-an3q1", "listening-gist", "What change is the speaker announcing?", [
            "The thesis workshop has moved to Monday.",
            "Registration is closed to everyone.",
            "The workshop will be held in the paint room on Friday.",
            "Students must bring a finished paper."
          ], 0, "He says the Friday workshop has been moved to Monday at four."],
          ["ibt5-l-an3q2", "listening-detail", "What should students bring?", [
            "One sentence that they think states the thesis",
            "A can of paint for the Friday room",
            "Proof that they did not register",
            "A second signup form"
          ], 0, "He asks them to bring one sentence that states the thesis."]
        ]),
        B.dialog("ibt5-l-an4", "announcement", [
          ["N", "Listen to an announcement in the library lobby."],
          ["W", "The quiet floor will be closed from Wednesday morning through Thursday evening while the carpet is replaced. Please use the tables on the first floor or the graduate study room. Those areas allow quiet talk, so they are less silent than the closed floor. The computers on the quiet floor will also be unavailable. Regular hours return Friday."]
        ], [
          ["ibt5-l-an4q1", "listening-gist", "Why will the quiet floor be closed?", [
            "The carpet is being replaced.",
            "The computers are moving to the first floor forever.",
            "Graduate students reserved it for the semester.",
            "Friday hours are being canceled."
          ], 0, "The floor is closed while the carpet is replaced."],
          ["ibt5-l-an4q2", "listening-detail", "Where does the speaker tell students to work instead?", [
            "The first-floor tables or the graduate study room",
            "The quiet-floor computers",
            "Only off-campus libraries",
            "The carpet office"
          ], 0, "She says to use the first-floor tables or the graduate study room."]
        ])
      ]),
      upper: B.choose([
        ["ibt5-l-ch16", "listening-idiom", "M", "The professor said my thesis was in the ballpark.", [
          "So the main idea is close, even if some details need work.",
          "The game is at the ballpark tonight.",
          "Park the car behind the library.",
          "Your thesis is about sports."
        ], 0, "In the ballpark means roughly acceptable or close enough."],
        ["ibt5-l-ch17", "listening-inference", "W", "I would revise the middle, but the deadline is in three hours.", [
          "There may not be time for a large rewrite.",
          "The middle of the book is missing.",
          "Three hours is the length of the class.",
          "You already turned the paper in."
        ], 0, "A large revision of the middle is hard to finish in three hours."],
        ["ibt5-l-ch18", "listening-purpose", "M2", "Is Friday's citation workshop still open to people who did not register?", [
          "Yes, you can come if there is a seat left.",
          "Friday comes before Saturday.",
          "I registered for a swim class.",
          "The citation is on page nine."
        ], 0, "He asks whether unregistered students may attend, and the reply answers that."]
      ]).concat([
        B.dialog("ibt5-l-cv5", "conversation", [
          ["N", "Listen to a conversation between a student and a professor."],
          ["M", "You said my second paragraph needs more evidence. I thought the example about the park vote was enough."],
          ["W", "The example is relevant, but you never show how it proves your claim. A reader has to guess the link."],
          ["M", "If I add two sentences after the example, will that satisfy the comment?"],
          ["W", "It might, if those sentences say what the vote changed and why that change supports you. Length alone will not do it."],
          ["M", "I see. I was adding detail about the trees, which does not answer the question. I will revise the link instead."]
        ], [
          ["ibt5-l-cv5q1", "listening-purpose", "Why does the student talk with the professor?", [
            "To understand a comment about missing evidence",
            "To change the topic from the park to the trees",
            "To ask for two extra pages of credit",
            "To remove the claim from the paper"
          ], 0, "He asks about the comment that the second paragraph needs more evidence."],
          ["ibt5-l-cv5q2", "listening-inference", "What was wrong with adding details about the trees?", [
            "Those details did not show how the example supports the claim.",
            "The park in the paper had no trees.",
            "The professor wanted a much longer paragraph.",
            "The vote example was off topic."
          ], 0, "He realizes the tree details do not answer the question, and she says the new sentences must explain the link."]
        ]),
        B.dialog("ibt5-l-cv6", "conversation", [
          ["N", "Listen to a conversation between two writing tutors."],
          ["W", "The student at four only wants grammar marks. His paragraphs also change topic in the middle."],
          ["M", "If we spend the whole session on commas, he will leave with the same confused structure."],
          ["W", "I agree, but he gets frustrated when I will not edit line by line. He says grammar is the grade."],
          ["M", "Start with one paragraph. Ask him what job that paragraph has. Then correct a few sentences inside it so he sees both levels."],
          ["W", "That is a fair compromise. I will say why the order comes first and still leave him with some edited lines."]
        ], [
          ["ibt5-l-cv6q1", "listening-gist", "What problem are the tutors discussing?", [
            "How to help a student who wants only grammar corrections",
            "How to cancel the four o'clock session",
            "Which comma rules will be on the exam",
            "Whether tutors should stop editing entirely"
          ], 0, "They discuss a student who wants grammar marks but also has paragraphs that change topic."],
          ["ibt5-l-cv6q2", "listening-inference", "What does the man think should happen before line-by-line editing?", [
            "The student should identify the job of one paragraph.",
            "The tutor should fix every comma in the paper.",
            "The session should be spent only on the grade.",
            "The student should leave without any edited sentences."
          ], 0, "He says to start by asking what job the paragraph has, and then correct a few sentences."]
        ]),
        B.dialog("ibt5-l-tk2", "talk", [
          ["N", "Listen to part of a talk in an environmental science class."],
          ["M", "Soil does not all hold water in the same way. Sand is made of large grains with wide spaces between them. Rain drains through those spaces quickly, so a sandy bed dries soon after a storm. Clay is made of tiny flat particles. Its spaces are narrow, and water clings to the particles, so clay can stay wet for several days. Neither extreme suits every plant. Water moving fast through sand can carry nutrients away before roots take them up. Clay can hold so much water that roots sit in mud and receive too little air. Loam is a mixture of sand, clay, and bits of decayed plants. The sand leaves paths for air and drainage, while the clay and plant bits store moisture and nutrients. A gardener can notice the difference by wetting a handful and pressing it. Sand falls apart. Clay forms a sticky ribbon. Loam holds and then crumbles. That clue guides watering and drainage before anything is planted."]
        ], [
          ["ibt5-l-tk2q1", "listening-gist", "What is the talk mainly about?", [
            "How sand, clay, and loam hold water differently",
            "How to build a garden wall out of clay",
            "Why rain never reaches plant roots",
            "How nutrients are made inside sand grains"
          ], 0, "The speaker compares how sand, clay, and loam deal with water."],
          ["ibt5-l-tk2q2", "listening-detail", "Why can clay stay wet for several days?", [
            "Water clings to its tiny particles.",
            "Its spaces are wider than the spaces in sand.",
            "It contains no decayed plants.",
            "Rain cannot enter it at all."
          ], 0, "Clay particles are tiny, the spaces are narrow, and water clings to them."],
          ["ibt5-l-tk2q3", "listening-detail", "What problem can fast drainage in sand cause?", [
            "Nutrients may wash away before roots take them up.",
            "Roots receive too little air.",
            "The soil forms a sticky ribbon.",
            "The bed stays muddy for a week."
          ], 0, "Water moving quickly through sand can carry nutrients away."],
          ["ibt5-l-tk2q4", "listening-inference", "A handful of wet soil holds together and then crumbles. What would the speaker call it?", [
            "Loam",
            "Pure sand",
            "Pure clay",
            "A soil with no air paths"
          ], 0, "He says loam holds and then crumbles, while sand falls apart and clay forms a ribbon."]
        ]),
        B.dialog("ibt5-l-tk3", "talk", [
          ["N", "Listen to part of a talk in a history class."],
          ["W", "In the early eighteen hundreds, towns set their clocks by the local sun. Noon was the moment when the sun stood highest there. A town farther west reached that moment later, so its clocks disagreed with clocks in the east. Coach travel was slow, and most people could live with the difference. Railroads changed the problem. Trains followed printed schedules and sometimes shared a single track. If two towns meant different hours by the same printed number, a meeting time that was safe at one station could be wrong at the next. Crews had to guess which local clock a timetable used. Companies therefore grouped regions into time zones. Every clock in a zone used one time, and the next zone differed by one hour. Stations printed the zone beside the departure time. Governments later adopted a similar standard for public life. The sun did not begin to move in steps. People agreed to share a clock so that travelers and workers would mean the same hour."]
        ], [
          ["ibt5-l-tk3q1", "listening-gist", "What is the main point of the talk?", [
            "Railroads pushed towns to share standard time zones.",
            "The sun began moving in one-hour steps.",
            "Coach travel was faster than the trains.",
            "Eastern towns always reached noon before the sun rose."
          ], 0, "The speaker explains why railroad schedules made local sun time impractical and led to time zones."],
          ["ibt5-l-tk3q2", "listening-detail", "How did towns decide when noon was?", [
            "Noon was when the sun stood highest in that town.",
            "Noon was the same printed number in every town.",
            "Noon came one hour later in the east.",
            "The railroad company announced noon each morning."
          ], 0, "Noon was the moment when the local sun stood highest."],
          ["ibt5-l-tk3q3", "listening-detail", "How did neighboring time zones differ?", [
            "By one hour",
            "By ten minutes",
            "By the speed of the coach",
            "They did not differ at all"
          ], 0, "The next zone differed by one hour."],
          ["ibt5-l-tk3q4", "listening-inference", "Why was a shared clock more important for trains than for coaches?", [
            "Trains met on schedules, so a wrong hour could be dangerous.",
            "Coaches used printed time zones long before trains did.",
            "The sun moved faster after railroads were built.",
            "Governments had already set one national noon for coach travel."
          ], 0, "Coach trips were slow enough to live with local differences, but trains sharing a track needed one meaning for a printed time."]
        ])
      ])
    },
    writing: {
      sentences: [
        B.buildSentence("ibt5-w-b1", "verb-tense", "Have you finished the draft?", "", "", ["finish", "last night", "finished", "it", "I"], ["I", "finished", "it", "last night"], "Last night requires the past form finished, not the base form finish."),
        B.buildSentence("ibt5-w-b2", "inversion", "Do students often arrive without a draft?", "", "", ["students do", "arrive", "Seldom", "do", "without a draft", "students"], ["Seldom", "do", "students", "arrive", "without a draft"], "Seldom at the start needs inversion: do plus the subject students."),
        B.buildSentence("ibt5-w-b3", "parallelism", "What will the tutor comment on?", "The tutor will comment on", "", ["the ending", "ending the paper", "and", "the evidence,", "the claim,"], ["the claim,", "the evidence,", "and", "the ending"], "Claim, evidence, and ending are parallel nouns. Ending the paper breaks the pattern."),
        B.buildSentence("ibt5-w-b4", "prepositions", "Where is the writing center?", "", "", ["of the library", "onto", "the second floor", "on", "is", "It"], ["It", "is", "on", "the second floor", "of the library"], "Use on with a floor and of with the building. Onto does not fit."),
        B.buildSentence("ibt5-w-b5", "conjunctions", "Will you come if only a morning slot is open?", "", "", ["only if", "even", "is open", "a morning slot", "I", "will come"], ["I", "will come", "only if", "a morning slot", "is open"], "Only if joins the result to the condition. Even cannot introduce that clause."),
        B.buildSentence("ibt5-w-b6", "subject-verb-agreement", "Do the tutors have time this week?", "", "", ["are", "small", "is", "of open slots", "The number"], ["The number", "of open slots", "is", "small"], "Number is singular, so the verb is is even though slots is plural."),
        B.buildSentence("ibt5-w-b7", "word-form", "How was the tutor's feedback?", "", "", ["helpful", "helpfully", "extremely", "was", "The feedback"], ["The feedback", "was", "extremely", "helpful"], "Helpful is the adjective after was. Helpfully is an adverb and does not fit."),
        B.buildSentence("ibt5-w-b8", "articles", "Did a tutor read your essay?", "", "", ["experienced tutor", "a", "read it", "Yes,", "an"], ["Yes,", "an", "experienced tutor", "read it"], "Experienced begins with a vowel sound, so use an rather than a."),
        B.buildSentence("ibt5-w-b9", "reduced-clauses", "Which students may use the Sunday hours?", "", "", ["may use", "enroll", "those hours", "enrolled this term", "Students"], ["Students", "enrolled this term", "may use", "those hours"], "Enrolled this term is a reduced clause meaning who are enrolled. The verb enroll does not fit there."),
        B.buildSentence("ibt5-w-b10", "verb-tense", "When did you send the draft?", "", "", ["send", "before class", "sent", "the draft", "I"], ["I", "sent", "the draft", "before class"], "The question asks about a completed past action, so the verb is sent.")
      ],
      email: {
        id: "ibt5-w-email",
        to: "writingcenter@campus.edu",
        subject: "Request for a morning tutoring session",
        scenario: "You want help from the campus writing center on an essay draft. Write an email to the writing center. In your email, do the following.",
        bullets: [
          "Say which assignment you are working on and when it is due.",
          "Describe the kind of help you want.",
          "Ask if a morning appointment is available this week."
        ],
        model: "Dear Writing Center,\n\nI am drafting the second paper for History 210, a five-page essay on city parks, and it is due next Monday. I have a complete first draft, but the middle section does not clearly support my claim.\n\nI would like a tutor to look at the organization and at the way I use two sources. I am not asking anyone to rewrite the paper. I mainly want questions that show me where a reader would get lost.\n\nDo you have a morning appointment open this week, ideally on Wednesday or Thursday before noon? I am free then except for a short lab at eight. I can send the draft tonight if that would help the tutor prepare. Thank you.\n\nSincerely,\nJordan Lee"
      },
      discussion: {
        id: "ibt5-w-disc",
        course: "First-Year Composition",
        professor: "Professor Nguyen",
        prompt: "Some instructors require students to visit the writing center before submitting a major paper. Others say the visit should be voluntary. What is your view?",
        students: [
          { name: "Hannah", text: "A required visit is useful because students who need help the most are often the ones who never book a session." },
          { name: "Omar", text: "It should be voluntary. A forced appointment wastes the tutor's time if the student has not even written a draft." }
        ],
        model: "A writing-center visit should be required before a major paper, with one important limit. Hannah is right that the students who most need a reader are often the ones who never book a session. A requirement puts that reader in front of them while there is still time to revise. Omar's objection is also fair: a forced meeting wastes everyone if the student arrives with no draft. The rule should therefore say that students must bring at least a partial draft and one question. The tutor can then respond to real writing instead of giving a general speech. I would not require a visit for a short response written in class, because there is nothing to revise. For a paper worth a large part of the grade, one prepared appointment is a reasonable expectation, not a punishment."
      }
    },
    speaking: {
      repeat: {
        scenario: "You are checking in at the campus writing center. Listen to the receptionist and repeat each sentence.",
        voice: "M",
        sentences: [
          { id: "ibt5-s-rp1", text: "Please wait by the front table." },
          { id: "ibt5-s-rp2", text: "Have your draft open on the laptop now." },
          { id: "ibt5-s-rp3", text: "A tutor will meet with you in room number four." },
          { id: "ibt5-s-rp4", text: "Please remember to bring the full assignment sheet and your latest draft." },
          { id: "ibt5-s-rp5", text: "Sessions last about thirty minutes, so please tell the tutor your main concern first." },
          { id: "ibt5-s-rp6", text: "If you arrive very late, the tutor may shorten the session but will still help you." },
          { id: "ibt5-s-rp7", text: "When the session ends, write down the next step and book another visit if the paper is still due soon." }
        ]
      },
      interview: {
        scenario: "A writing instructor is interviewing students about how they write. Answer each question in your own words.",
        voice: "M",
        questions: [
          { id: "ibt5-s-iv1", text: "How do you usually start a writing assignment?", model: "I start by reading the prompt twice and marking the verb, such as compare or explain. Then I list what I already know and what I still need to look up. I do not try to write a perfect introduction first. I write a rough claim, put three points under it, and draft the body. If I get stuck, I leave a note in brackets and keep going. That first pass is messy, but it gives me something I can fix." },
          { id: "ibt5-s-iv2", text: "Describe a time when feedback helped you improve a paper.", model: "On my first history paper, the tutor said each paragraph started with a fact but never said why the fact mattered. I had described a park, a vote, and a newspaper, and I thought the link was obvious. It was not. I added one sentence at the start of each paragraph that stated its job. The next draft was clearer, and my grade improved. The feedback did not give me new research. It showed me where a reader would get lost." },
          { id: "ibt5-s-iv3", text: "Do you prefer to write alone or with a tutor? Why?", model: "I prefer to write the first draft alone and then meet a tutor. Alone, I can follow a messy idea without stopping to explain it. A tutor helps most after there is a real page to discuss. If I go too early, we talk about the topic instead of the sentences. With a draft, the tutor can point to a confusing line or a missing example. I like that the tutor asks questions rather than rewriting my words." },
          { id: "ibt5-s-iv4", text: "Should universities require a writing course for every student? Explain your view.", model: "I think every student should take a writing course, including science majors. Work later on will require a clear email, a lab summary, or a reason for a decision. A required course gives practice and feedback before those tasks really count. Students who already write well should be able to focus on writing in their field. I would not want a huge class with no comments on papers. A small required course with real feedback is worth the time." }
        ]
      }
    }
  });
})();

(function () {
  var B = globalThis.TOEFL_BUILD;
  globalThis.TOEFL.ibt.push({
    id: "ibt-3",
    name: "iBT Practice Test 3",
    blurb: "Gallery visits and the ethics of art conservation, plus an everyday look at the prisoner's dilemma.",
    reading: {
      router: [
        B.ctw(
          "ibt3-r-ctw",
          "The campus gallery asks visitors to follow a few simple rules during the conservation week exhibit.",
          "Please leave large backpacks at reception before entering the galleries and avoid touching frames or leaning against painted walls inside the exhibit."
        ),
        B.daily("ibt3-r-d1", "email", "Seats for the care talk", {
          kicker: "Email",
          heading: "Thursday talk still has seats",
          rows: [
            ["From", "Gallery Education"],
            ["To", "Museum studies seminar"],
            ["Date", "Monday, October 5"],
            ["Subject", "Thursday talk still has seats"]
          ],
          body: "Twenty seats remain for Thursday's talk on caring for old posters. It starts at 2:00 p.m. in the gallery lobby and ends by 2:45. Admission is free with a campus card. Bags larger than a book must be checked, and the talk will not be recorded. Reply by Wednesday noon if you want a reserved seat. Walk-in visitors may take any seat still empty at 1:55."
        }, [
          ["ibt3-r-d1q1", "reading-main-idea", "What is the main purpose of the email?", [
            "To assign a recorded lecture as homework",
            "To offer remaining seats for Thursday's talk",
            "To announce that the gallery will close at 2:45",
            "To sell posters from the conservation week exhibit"
          ], 1, "The email tells the seminar that twenty seats remain and explains how to reserve one."],
          ["ibt3-r-d1q2", "reading-detail", "What must a visitor do with a bag larger than a book?", [
            "Leave it in the seminar classroom",
            "Carry it into the lobby during the talk",
            "Check it before the talk",
            "Use it to hold a reserved seat"
          ], 2, "The email says bags larger than a book must be checked."]
        ]),
        B.daily("ibt3-r-d2", "notice", "Exhibit rules this week", {
          kicker: "Notice",
          heading: "Rules for the poster exhibit",
          rows: [
            ["Posted by", "Campus Gallery"],
            ["Dates", "October 6 to October 17"]
          ],
          body: "Pencils are allowed for notes, but pens and markers are not. Flash photography is prohibited in every room. You may photograph the first room without flash. Do not touch frames, glass, or the surface of a poster. Lockers beside reception are free and require a campus card. A staff member may ask you to step back if a work is crowded. Questions belong at the desk, not in the galleries."
        }, [
          ["ibt3-r-d2q1", "reading-detail", "Where may visitors take photographs?", [
            "In every room, if they use a pencil",
            "Only in the first room, and without flash",
            "Only after a staff member steps back",
            "In the lockers beside reception"
          ], 1, "The notice allows photography in the first room without flash and prohibits flash in every room."],
          ["ibt3-r-d2q2", "reading-inference", "What can be inferred about a visitor who brings a pen?", [
            "The pen may be used if the poster is behind glass.",
            "The visitor should not use the pen for notes in the exhibit.",
            "The locker will not open without a pen.",
            "Staff will provide a marker instead."
          ], 1, "Pencils are allowed for notes, but pens are not, so a pen is not an appropriate writing tool there."],
          ["ibt3-r-d2q3", "reading-vocab", "The word 'prohibited' in the notice is closest in meaning to", [
            "encouraged",
            "not allowed",
            "expensive",
            "delayed"
          ], 1, "Flash photography is prohibited, meaning it is not allowed in any room."]
        ]),
        B.academic("ibt3-r-ac", "The Prisoner's Dilemma in Daily Life", [
          "Imagine two roommates who share a kitchen. Each can save effort by leaving the dishes for the other. If both wash up, the kitchen stays usable. If both leave the dishes, it becomes unpleasant for both. The temptation to skip the chore, while hoping the other person will do it, is the heart of the prisoner's dilemma.",
          "The name comes from a story about two suspects questioned separately. If both stay quiet, both receive a light penalty. If one blames the partner while that partner stays quiet, the blamer goes free and the quiet partner is punished heavily. If both blame each other, both receive a medium penalty. The suspects cannot check what the other person will say. They therefore treat blaming as the safer move, and together they do worse than if both had stayed quiet.",
          "The same pattern appears on campus. Two classmates may each hope the other will draft a shared report. When the situation happens only once, the selfish choice is common. When the same people will meet again, cooperation is more likely, because skipping a chore today can mean less help tomorrow."
        ], [
          ["ibt3-r-acq1", "reading-main-idea", "What is the main idea of the passage?", [
            "Roommates should never share a kitchen if dishes are involved.",
            "A short-run temptation can leave both people worse off than cooperation would.",
            "Suspects receive the lightest penalty when each one blames the other.",
            "People cooperate only when they will never meet again."
          ], 1, "The passage uses dishes, suspects, and campus examples to show how a selfish shortcut can produce a worse result for both people."],
          ["ibt3-r-acq2", "reading-detail", "In the story, what happens if both suspects stay quiet?", [
            "Both go free.",
            "Both receive a light penalty.",
            "Both receive the heavy penalty.",
            "The quiet partner is punished more than the blamer."
          ], 1, "The second paragraph says that if both stay quiet, both receive a light penalty."],
          ["ibt3-r-acq3", "reading-vocab", "The word 'temptation' in the passage is closest in meaning to", [
            "a strong pull to do something",
            "a written kitchen schedule",
            "a legal penalty",
            "a noisy complaint"
          ], 0, "The temptation is the pull to skip the chore while hoping the other person will do it."],
          ["ibt3-r-acq4", "reading-reference", "The word 'They' in the sentence 'They therefore treat blaming as the safer move' refers to", [
            "separate rooms",
            "medium penalties",
            "the suspects",
            "the classmates"
          ], 2, "The previous sentence names the suspects as the people who cannot check each other, so 'They' refers to the suspects."],
          ["ibt3-r-acq5", "reading-inference", "What can be inferred about people who expect to meet again?", [
            "They have no reason to care about a skipped chore.",
            "They are more likely to cooperate because today's choice affects tomorrow's help.",
            "They will always choose the selfish option in a shared kitchen.",
            "They receive a lighter legal penalty than strangers do."
          ], 1, "The last paragraph says cooperation is more likely when people will meet again, because skipping a chore today can mean less help tomorrow."]
        ])
      ],
      lower: [
        B.ctw(
          "ibt3-l-ctw",
          "A short talk about caring for old posters will be held in the gallery lobby.",
          "Gallery visitors may attend without tickets but should arrive early because seating remains limited after noon and doors close promptly when the talk begins."
        ),
        B.daily("ibt3-l-d1", "messages", "Meeting at the gallery", {
          kicker: "Messages",
          heading: "Timed entry",
          messages: [
            { from: "Alex", text: "The poster exhibit has timed entry at 3:00 or 4:00. I can make 3:00, and the lobby talk is right after that slot." },
            { from: "Nora", text: "I am in studio until 3:30, so 3:00 is impossible. Can we use the 4:00 entry and skip the talk?" },
            { from: "Alex", text: "Yes. Four o'clock still leaves an hour before the gallery closes at 5:00. I will book two student tickets under my name." },
            { from: "Nora", text: "Book them. I will come straight from the studio with a pencil, not a pen, and I will leave my portfolio in the locker." }
          ]
        }, [
          ["ibt3-l-d1q1", "reading-detail", "Which entry time do Alex and Nora choose?", [
            "3:00, so they can attend the lobby talk",
            "4:00, with tickets under Alex's name",
            "3:30, when Nora's studio ends",
            "5:00, when the gallery closes"
          ], 1, "Nora cannot come at 3:00, and Alex agrees to book the 4:00 entry under Alex's name."],
          ["ibt3-l-d1q2", "reading-inference", "What can be inferred about Nora's portfolio?", [
            "She plans to carry it through the exhibit.",
            "Alex will check it with the tickets.",
            "She does not plan to bring it into the galleries.",
            "It is required for the 4:00 talk."
          ], 2, "Nora says she will leave the portfolio in the locker, so she does not intend to carry it through the visit."]
        ]),
        B.daily("ibt3-l-d2", "form", "Workroom observation request", {
          kicker: "Form",
          heading: "Request to observe a care session",
          rows: [
            ["Name", "Samir Shah"],
            ["Course", "Introduction to Museum Studies"],
            ["Date requested", "Wednesday, October 14, 9:00 to 10:00"],
            ["Group size", "One student"],
            ["Agreement", "I will not touch objects or tools."]
          ],
          body: "Observers stand behind the marked line and may take pencil notes. Questions wait until the conservator pauses. Food, drink, and pens are not allowed in the workroom. Approval is emailed within three school days. A denied request may be submitted again for a later date."
        }, [
          ["ibt3-l-d2q1", "reading-detail", "How long is the visit Samir requested?", [
            "Three school days",
            "One hour on Wednesday morning",
            "The full conservation week",
            "Ten minutes behind the marked line"
          ], 1, "The date row runs from 9:00 to 10:00, which is one hour on Wednesday morning."],
          ["ibt3-l-d2q2", "reading-inference", "What can be inferred if Samir brings a pen?", [
            "The pen can replace a pencil for notes.",
            "He would be breaking a workroom rule.",
            "The conservator will lend him tools.",
            "The request will be approved faster."
          ], 1, "The form says pens are not allowed in the workroom, so bringing one would break that rule."],
          ["ibt3-l-d2q3", "reading-vocab", "The word 'denied' in the form is closest in meaning to", [
            "refused",
            "scheduled",
            "copied",
            "praised"
          ], 0, "A denied request is one that has been refused, which is why the student may try a later date."]
        ])
      ],
      upper: [
        B.ctw(
          "ibt3-u-ctw",
          "Decisions about cleaning an old painting are partly scientific and partly ethical.",
          "Careful treatment should remove only loose surface grime while protecting the original paint because harsher methods can accidentally lift pigment from aged canvas fibers."
        ),
        B.academic("ibt3-u-ac", "What Should a Cleaning Leave Behind?", [
          "One approach to an old painting tries to make it look newly finished. Dirt is removed and colors are brightened. Visitors often prefer that result because the image is easy to read. Another approach stops sooner. It leaves some signs of age, on the view that those signs belong to the object's history and that a thorough cleaning can lift original paint along with grime.",
          "A widely taught guardrail is reversibility. Material added today should, when possible, be removable later without harming what remains of the artist's work. Perfect reversal is rare. A treatment that looked brilliant in one decade may look mistaken in the next, so later caretakers need a way back. The practical rule is therefore more cautious: do as little as necessary, record every step, and prefer a repair that can be undone.",
          "Honesty toward viewers matters as well. A reconstructed passage that nobody can detect may lead an audience to believe the artist painted every surviving inch. Some museums therefore ask that repairs stay quiet from a normal distance but remain detectable up close. The goal is not to display damage for its own sake. It is to keep trust. An object can be stable and readable without hiding what was added."
        ], [
          ["ibt3-u-acq1", "reading-main-idea", "What is the main idea of the passage?", [
            "The best cleaning always makes an old painting look newly finished.",
            "Conservation choices should balance readability with history, reversibility, and honesty.",
            "Visitors should be prevented from seeing any sign of age or repair.",
            "Fashion is a reliable guide to how thoroughly a picture should be cleaned."
          ], 1, "The passage sets a more finished look against signs of age, then adds reversibility and honest repairs as limits on treatment."],
          ["ibt3-u-acq2", "reading-detail", "According to the passage, what should material added today be, when possible?", [
            "Invisible even under close looking",
            "Removable later without harming the remaining work",
            "Bright enough to match a later decade's fashion",
            "Left unrecorded so the repair stays private"
          ], 1, "Reversibility means material added today should be removable later without harming what remains of the artist's work."],
          ["ibt3-u-acq3", "reading-vocab", "The word 'detectable' in the passage is closest in meaning to", [
            "noticeable",
            "permanent",
            "fashionable",
            "accidental"
          ], 0, "Repairs that remain detectable up close are repairs a close viewer can notice."],
          ["ibt3-u-acq4", "reading-reference", "The word 'It' in the sentence 'It is to keep trust' refers to", [
            "the damage",
            "the goal",
            "a normal viewing distance",
            "the artist"
          ], 1, "The previous sentence says the goal is not to display damage for its own sake, and 'It' continues that subject."],
          ["ibt3-u-acq5", "reading-inference", "What can be inferred about a repair that no viewer can detect?", [
            "It always protects original paint better than a visible repair.",
            "It may give viewers a false idea of how much the artist painted.",
            "It satisfies reversibility because it can never be found.",
            "It is required by museums that want repairs detectable up close."
          ], 1, "The passage says an undetectable reconstruction may lead people to believe the artist painted every surviving inch."]
        ])
      ]
    },
    listening: {
      router: B.choose([
        ["ibt3-r-ch1", "listening-purpose", "W", "Where do I check a backpack before the exhibit?", [
          "The lockers are just past the reception desk.",
          "I checked my coat at the concert.",
          "Backpacks are on sale this week.",
          "The exhibit opens on Thursday."
        ], 0, "She asks where to check a bag, and the lockers past reception answer that."],
        ["ibt3-r-ch2", "listening-inference", "M", "The three o'clock entry is full, but four o'clock still has seats.", [
          "Then I will book the later time.",
          "Three of my friends like that poster.",
          "The seats in the lecture hall are blue.",
          "I already saw the exhibit last fall."
        ], 0, "If the earlier entry is full, booking the later one is the practical response."],
        ["ibt3-r-ch3", "listening-idiom", "W", "Let's touch base after you read the group draft.", [
          "The base of the frame is cracked.",
          "I will text you once I finish the draft.",
          "Drafts must be printed on one side.",
          "I touched the glass by accident."
        ], 1, "'Touch base' means check in, so a text after reading the draft fits."],
        ["ibt3-r-ch4", "listening-purpose", "M", "Could you tell me whether the talk is included with a student ticket?", [
          "Yes, the ticket covers the lobby talk as well.",
          "Students pay extra for lockers.",
          "I included a pencil in my bag.",
          "The talk was moved from last month."
        ], 0, "He asks if the ticket includes the talk, and the first response answers yes."],
        ["ibt3-r-ch5", "listening-inference", "W2", "If both of us wait for the other to reserve the tickets, we will lose the slot.", [
          "Then one of us should book them today.",
          "The slot machine is in the lobby.",
          "I waited for the bus this morning.",
          "Tickets from last week are still in my bag."
        ], 0, "Waiting on each other would lose the slot, so someone needs to book today."],
        ["ibt3-r-ch6", "listening-idiom", "M2", "Repainting the whole mural may be over the top.", [
          "So a lighter repair might be enough.",
          "The mural is painted on the top floor.",
          "I went over my notes last night.",
          "Top lighting makes the colors brighter."
        ], 0, "'Over the top' means excessive, so a lighter repair is the matching idea."],
        ["ibt3-r-ch7", "listening-purpose", "W", "Do you know what time the workroom observation ends?", [
          "Observers stand behind a marked line.",
          "It ends at ten, before the next session.",
          "I observed a class yesterday.",
          "The workroom is beside the lobby."
        ], 1, "The question asks when it ends, and only the ten o'clock reply gives a time."],
        ["ibt3-r-ch8", "listening-inference", "M", "I would have taken notes, but pens are not allowed inside.", [
          "You can use a pencil and still take notes.",
          "Notes from the lecture are posted online.",
          "I allowed extra time for the bus.",
          "Pens are sold at the campus store."
        ], 0, "The ban is on pens, not on notes, so a pencil solves the problem he stated."]
      ]).concat([
        B.dialog("ibt3-r-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "My ticket says three, but I am a little early. Can I go in now?"],
          ["M", "Entry starts ten minutes before the time on the ticket. A large bag still has to go in a locker."],
          ["W", "I have a jacket and a sketchbook. Does the sketchbook count as a bag?"],
          ["M", "No. You may bring it if you use pencil, not pen. Pens are not allowed near the posters."],
          ["W", "Can I stay for the care talk after I see the rooms?"],
          ["M", "Yes. It starts at four in the lobby, and a student ticket already includes it."],
          ["W", "I will lock the bag and come back ten minutes early."]
        ], [
          ["ibt3-r-cv1q1", "listening-gist", "What does the woman want to know?", [
            "How early she may enter and what she may carry",
            "How to get a refund for a four o'clock ticket",
            "Where the gallery sells pens and sketchbooks",
            "Whether the lockers close before the talk"
          ], 0, "She asks about entering early, about her sketchbook, and about staying for the talk."],
          ["ibt3-r-cv1q2", "listening-detail", "What is the woman allowed to bring inside?", [
            "A pen for notes on the posters",
            "A large bag if she holds it",
            "A sketchbook, if she uses pencil",
            "A second ticket for the four o'clock talk"
          ], 2, "The man says she may bring the sketchbook if she uses pencil rather than pen."]
        ]),
        B.dialog("ibt3-r-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "Professor, the form says I can observe on Wednesday at nine. Is the session still open?"],
          ["W", "Yes, for one student. You will stand behind the line, and you will not handle any object."],
          ["M", "May I ask questions while the work is happening?"],
          ["W", "Wait for a pause. The conservator cannot stop in the middle of a delicate step just to explain it."],
          ["M", "I need a short description for class. Can I take photos of the tools?"],
          ["W", "No photos in the workroom. Pencil notes are fine, and you can write the description afterward from those notes."],
          ["M", "Understood. I will be there at nine with a pencil."]
        ], [
          ["ibt3-r-cv2q1", "listening-purpose", "Why does the student talk to the professor?", [
            "To confirm the rules for his workroom observation",
            "To ask her to handle an object for the class",
            "To move the session from Wednesday to a later week",
            "To get permission to photograph the tools"
          ], 0, "He checks that the Wednesday session is open and then asks what he may do during it."],
          ["ibt3-r-cv2q2", "listening-detail", "When may the student ask a question?", [
            "Only after he writes the whole description",
            "During a pause, not in the middle of a delicate step",
            "While he is photographing the tools",
            "Before nine, and not during the session"
          ], 1, "The professor tells him to wait for a pause because the conservator cannot stop mid-step."]
        ]),
        B.dialog("ibt3-r-an1", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["M", "Our gallery visit is still on Friday, but the meeting point has changed. Gather at the side door of the student union at 1:40, not at the library. Bring your campus card and a pencil. Large bags will not fit in the remaining lockers, so leave them at home. We will stay together in the first two rooms and be back before three. If you miss the door time, you cannot join the group later."]
        ], [
          ["ibt3-r-an1q1", "listening-purpose", "Why does the speaker make the announcement?", [
            "To cancel Friday's visit because the lockers are full",
            "To explain a new meeting place and what to bring",
            "To assign a pencil drawing due before three",
            "To move the class permanently to the side door"
          ], 1, "He says the visit is still on but the meeting point has changed, then gives the time and what to bring."],
          ["ibt3-r-an1q2", "listening-detail", "What should students do with large bags?", [
            "Check them in the remaining lockers",
            "Carry them through the first two rooms",
            "Leave them at home",
            "Drop them at the library before 1:40"
          ], 2, "He says large bags will not fit in the remaining lockers, so students should leave them at home."]
        ]),
        B.dialog("ibt3-r-an2", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["W", "The gallery is offering extra credit for Monday's public talk on repairing a faded mural. It begins at five in the lobby and lasts about forty minutes. Sign the sheet on my desk if you plan to go. Write one paragraph about the choice the speaker describes, and submit it by Wednesday. Attendance without the paragraph will not earn the credit. The talk is free, but seats are limited."]
        ], [
          ["ibt3-r-an2q1", "listening-gist", "What is the announcement about?", [
            "A required exam on mural repair",
            "Extra credit for attending a talk and writing a paragraph",
            "A fee for seats at a Wednesday workshop",
            "A change in the lobby's Monday closing time"
          ], 1, "She offers extra credit for the Monday talk if students also submit a paragraph by Wednesday."],
          ["ibt3-r-an2q2", "listening-detail", "What must the paragraph discuss?", [
            "The price of a lobby seat",
            "The choice the speaker describes",
            "A faded mural the student has painted",
            "The Wednesday office-hour schedule"
          ], 1, "Students must write one paragraph about the choice the speaker describes."]
        ]),
        B.dialog("ibt3-r-tk1", "talk", [
          ["N", "Listen to a talk on a podcast about a group-project dilemma."],
          ["W", "Two lab partners had four days to prepare a short slide deck. Each one hoped the other would build the slides. From either seat, waiting looked smart. If the partner did the work, the waiting student still got the grade and kept the evening free. If both waited, the deck would be missing and both grades would fall. If both worked, the work would be shared and the deck would exist. Neither partner could see what the other was doing that night, so each treated waiting as the safer bet. On the morning of the presentation they had six unfinished slides. Their instructor was not surprised. She said the grade was shared, but the effort was invisible until the deadline. A small change would have helped. If they had traded a two-slide draft every evening, each person could see whether the other was contributing. The situation would no longer be a single blind choice. It would be a series of small ones, and skipping a night would be noticed before the grade was lost."]
        ], [
          ["ibt3-r-tk1q1", "listening-gist", "What is the talk mainly about?", [
            "How to design the artwork on a slide",
            "Why two partners each waited and how a daily check could help",
            "Why shared grades should be replaced by pop quizzes",
            "How an instructor finished the slides overnight"
          ], 1, "The speaker explains a shared project in which each partner waited and then describes a daily draft exchange that would reveal effort sooner."],
          ["ibt3-r-tk1q2", "listening-detail", "What did the partners have on the morning of the presentation?", [
            "A finished deck and a free evening",
            "Six unfinished slides",
            "A two-slide draft from every night",
            "Separate grades for each partner"
          ], 1, "The speaker says that on the morning of the presentation they had six unfinished slides."],
          ["ibt3-r-tk1q3", "listening-detail", "What change does the speaker say would have helped?", [
            "Making the grade invisible until the next course",
            "Letting one partner skip every evening",
            "Trading a two-slide draft every evening",
            "Canceling the presentation after four days"
          ], 2, "She says trading a two-slide draft every evening would let each person see whether the other was contributing."],
          ["ibt3-r-tk1q4", "listening-inference", "What does the speaker imply about a single deadline?", [
            "It lets partners notice effort only when it may be too late.",
            "It guarantees that both partners will share the work.",
            "It is fairer than a series of small evening checks.",
            "It removes the temptation to wait."
          ], 0, "Effort stayed invisible until the deadline, and by then the grade was at risk, so one final moment of checking came too late."]
        ])
      ]),
      lower: B.choose([
        ["ibt3-l-ch1", "listening-purpose", "M", "How do I reserve a locker at the gallery?", [
          "Tap your campus card on the locker and set a code.",
          "Lockers are emptied every evening.",
          "I reserved a seat for the talk.",
          "The gallery code is printed on the map."
        ], 0, "He asks how to reserve a locker, and the card and code are the steps."],
        ["ibt3-l-ch2", "listening-idiom", "W", "I am on the fence about repainting the mural.", [
          "The fence outside the union was repaired.",
          "So you have not decided which treatment you prefer.",
          "Paint is stored behind the side door.",
          "I sat on the gallery bench for an hour."
        ], 1, "'On the fence' means undecided, so the reply about no decision yet fits."],
        ["ibt3-l-ch3", "listening-inference", "M2", "Both of us thought the other had emailed the gallery.", [
          "Then the request may never have been sent.",
          "Email from the gallery arrives at noon.",
          "I thought the exhibit closed on Friday.",
          "The other room is used for storage."
        ], 0, "If each person assumed the other sent the email, it is possible that nobody sent it."],
        ["ibt3-l-ch4", "listening-purpose", "W", "What should I do if I need to leave during the talk?", [
          "Use the side door so you do not cross the seats.",
          "The talk lasts about forty minutes.",
          "I left my pencil at the desk.",
          "Talks are recorded for absent students."
        ], 0, "She asks what to do, and the side door is the instruction."],
        ["ibt3-l-ch5", "listening-idiom", "M", "Getting the whole class into the small workroom is a long shot.", [
          "We can ask, but we should plan on a smaller group.",
          "The shot list is posted by the door.",
          "Long tours start at the side entrance.",
          "I work in that room on Thursdays."
        ], 0, "A long shot is unlikely, so planning on a smaller group matches."],
        ["ibt3-l-ch6", "listening-inference", "W2", "The label is so faded that visitors keep asking what the poster says.", [
          "Labels are printed in the campus shop.",
          "A clearer label would answer those questions.",
          "Visitors asked for a longer talk.",
          "The poster was moved to the lobby."
        ], 1, "If people cannot read the faded label, a clearer one would address the questions."],
        ["ibt3-l-ch7", "listening-purpose", "M", "Could you point me to the audio guides?", [
          "They are on the shelf beside the reception desk.",
          "I pointed out the mural yesterday.",
          "Guides last about twenty minutes.",
          "The audio file is for the next exhibit."
        ], 0, "He asks where the guides are, and the shelf beside reception is the location."]
      ]).concat([
        B.dialog("ibt3-l-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "Visitors keep stopping me to ask what this poster says. The label has faded to gray."],
          ["M", "We can print a new label without altering the poster. The words are still in the catalog."],
          ["W", "Should the new label look old, so it matches the paper?"],
          ["M", "No. Make it clearly new, with the date of the reprint in small type. People should see that the label was replaced and the poster was not."],
          ["W", "I will draft the text today. Do you want the artist's name larger?"],
          ["M", "Keep the same wording as the catalog, and add only the reprint date. Bring it to me before it goes on the wall."]
        ], [
          ["ibt3-l-cv1q1", "listening-gist", "What problem are the speakers solving?", [
            "A faded label that visitors cannot read",
            "A missing poster that must be reprinted",
            "A catalog that has the artist's name wrong",
            "A wall that needs to look older"
          ], 0, "Visitors cannot read the faded label, and the speakers plan a new label taken from the catalog."],
          ["ibt3-l-cv1q2", "listening-detail", "What should the new label include besides the catalog wording?", [
            "A larger artist name and a gray background",
            "The date of the reprint",
            "A note that the poster itself was altered",
            "A longer text written by the woman"
          ], 1, "The man says to keep the catalog wording and add only the reprint date."]
        ]),
        B.dialog("ibt3-l-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "I thought you were going to book the two gallery tickets. I was waiting for your text."],
          ["W", "I thought you were booking them. The three o'clock slot is gone now."],
          ["M", "Four o'clock is still open. If we both wait again, that one will disappear too."],
          ["W", "I can book it on my phone right now if you send me your student number."],
          ["M", "Sending it. Next time, let us say in the message who is doing the booking, so we do not duplicate the guess."],
          ["W", "Agreed. I will send you the confirmation as soon as the page accepts the cards."]
        ], [
          ["ibt3-l-cv2q1", "listening-purpose", "Why are the students talking?", [
            "Each assumed the other had booked the tickets.",
            "The woman needs help finding her phone.",
            "They want a refund for the three o'clock slot.",
            "The man cannot remember his student number."
          ], 0, "Each person says they thought the other was booking, and the three o'clock slot is already gone."],
          ["ibt3-l-cv2q2", "listening-detail", "What will the woman do next?", [
            "Wait for another text before using her phone",
            "Book the four o'clock tickets after she receives his number",
            "Cancel both cards and leave the gallery",
            "Ask the desk to reopen the three o'clock slot"
          ], 1, "She says she can book the remaining slot now if he sends his student number."]
        ]),
        B.dialog("ibt3-l-an1", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["W", "One correction for Friday's gallery visit. We will meet inside the lobby, not at the side door. The side entrance is closed for a delivery. Be there at 1:40 with your campus card. The group ticket is under my name, so do not buy a separate ticket online. If you are late, call me before you pay, and I will tell you whether the group is still in the first room."]
        ], [
          ["ibt3-l-an1q1", "listening-purpose", "Why does the speaker correct the plan?", [
            "The meeting place changed because a door is closed.",
            "The group ticket was canceled by the gallery.",
            "Students must each buy a ticket online before 1:40.",
            "The first room will be skipped on Friday."
          ], 0, "She says they will meet in the lobby because the side entrance is closed for a delivery."],
          ["ibt3-l-an1q2", "listening-detail", "What should a late student do before paying?", [
            "Buy a ticket under the instructor's name",
            "Wait at the closed side door",
            "Call the instructor",
            "Enter the first room without a card"
          ], 2, "She tells late students to call her before they pay."]
        ]),
        B.dialog("ibt3-l-an2", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["M", "Before tomorrow's visit, remember the photo rule. You may photograph the lobby mural without flash. In the poster rooms, keep phones away unless a staff member gives permission. Tripods are not allowed anywhere. If a guard asks you to delete a photo, do it and ask me later rather than arguing in the gallery. I would rather lose one picture than lose the group's visiting privileges."]
        ], [
          ["ibt3-l-an2q1", "listening-gist", "What is the announcement mainly about?", [
            "Where students may take photos during the visit",
            "How to borrow a tripod from the guard",
            "Why the lobby mural will be removed tomorrow",
            "How to argue a deletion with gallery staff"
          ], 0, "The speaker reviews where photography is allowed and what to do if a guard objects."],
          ["ibt3-l-an2q2", "listening-detail", "What may students photograph without special permission?", [
            "Any poster room, if the phone is silent",
            "The lobby mural, without flash",
            "The workroom tools, with a tripod",
            "A photo a guard has asked them to delete"
          ], 1, "He says they may photograph the lobby mural without flash, while poster rooms need permission."]
        ])
      ]),
      upper: B.choose([
        ["ibt3-u-ch1", "listening-inference", "W", "The repair looks seamless, but the file never says which areas were added.", [
          "Then a viewer cannot tell the original from the addition.",
          "Seamless paper is stored in the file room.",
          "I added the reading to my notes.",
          "The areas were measured last winter."
        ], 0, "If the repair cannot be seen and the record does not mark it, a viewer cannot separate original from addition."],
        ["ibt3-u-ch2", "listening-idiom", "M", "If nobody writes the first section, we are back to square one tomorrow.", [
          "The first square on the map is the lobby.",
          "Someone needs to start that section tonight.",
          "I wrote my name on the sign-in sheet.",
          "Tomorrow's class meets in room one."
        ], 1, "'Back to square one' means starting over, so someone must begin the section tonight."],
        ["ibt3-u-ch3", "listening-purpose", "W2", "I was hoping you could say whether a stable mural still needs a full repaint.", [
          "Full classes are listed on the stable door.",
          "Not if the surface is sound and the image can still be read.",
          "I hoped the paint would dry before noon.",
          "Murals are repainted every summer by rule."
        ], 1, "She asks whether full repainting is necessary, and the reply gives the condition under which it is not."]
      ]).concat([
        B.dialog("ibt3-u-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "The union wants the hallway mural to look new before parents' weekend. A full repaint would be faster than a careful cleaning."],
          ["W", "Faster is not the same as more honest. If we repaint lost parts, visitors may think the artist painted those parts."],
          ["M", "We could match the colors exactly. Most people will not lean in to check."],
          ["W", "That is the problem. I would clean only the loose dirt, fill nothing that is uncertain, and put a small note on the wall saying what was done."],
          ["M", "Will parents find a note disappointing?"],
          ["W", "Some might. I would rather disappoint them than invent a surface the artist did not make. The note can say the image was stabilized, not newly created."]
        ], [
          ["ibt3-u-cv1q1", "listening-gist", "What are the speakers debating?", [
            "Whether a hallway mural should be fully repainted or only stabilized",
            "Which parent weekend schedule fits the union",
            "How to match a paint color in the campus shop",
            "Whether visitors should be banned from the hallway"
          ], 0, "He suggests a full repaint for a new look, and she argues for limited cleaning plus an honest note."],
          ["ibt3-u-cv1q2", "listening-inference", "What does the woman imply about an exact color match?", [
            "It would prove that the artist painted the repaired area.",
            "It could hide the difference between original paint and new paint.",
            "It is impossible because the dirt is too loose.",
            "It matters only if parents read the wall note."
          ], 1, "She rejects the idea that people will not look closely, because a perfect match would let them mistake new paint for the artist's work."]
        ]),
        B.dialog("ibt3-u-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "I finished my half of the slides, and your half is still blank. We owed each other a draft last night."],
          ["M", "I was going to start after you sent yours. I did not want to copy your plan."],
          ["W", "I sent three slides at eight. You never replied, so I could not tell whether you were working."],
          ["M", "I saw them this morning. I can build my three before noon if you name the examples."],
          ["W", "Use the kitchen example and the group-project example. Send the file by eleven."],
          ["M", "I will. Next time I will answer when the first draft arrives."]
        ], [
          ["ibt3-u-cv2q1", "listening-purpose", "Why is the woman upset?", [
            "She did her part, and his part was still blank after the agreed time.",
            "She wanted him to duplicate her three slides exactly.",
            "She missed the reading about kitchens and group projects.",
            "She could not open the file he sent at eight."
          ], 0, "She stayed up to finish her half and says his half was still blank after the draft they owed each other."],
          ["ibt3-u-cv2q2", "listening-detail", "Which examples should the man use?", [
            "Any examples he invents before noon",
            "The kitchen example and the group-project example",
            "Only the three slides she sent at eight",
            "A new example about parents' weekend"
          ], 1, "She tells him to use the kitchen example and the group-project example from the reading."]
        ]),
        B.dialog("ibt3-u-tk1", "talk", [
          ["N", "Listen to a talk on a podcast about repairing a public mural."],
          ["M", "A hallway mural can be stable and still look tired. Dust dulls the color, and a few edges have flaked. A quick plan is to repaint the whole image so parents see something bright. That plan has a cost that is not about hours. New paint can cover surviving original paint, and a perfect match can make the addition impossible to see. A slower plan removes only loose dirt, leaves uncertain edges alone, and writes down every step. A small wall note then tells viewers what was done. People sometimes hear that note as an apology. I hear it as a label. It says which inches are the artist's and which inches are care. The mural does not need to pretend it was finished yesterday. It needs to remain readable without inventing history. If a future crew has a better method, the notes and the reversible materials give them a way back. Brightness that cannot be undone is a poor gift to the next caretaker."]
        ], [
          ["ibt3-u-tk1q1", "listening-gist", "What is the speaker's main point?", [
            "A public mural should be repainted whenever it looks tired.",
            "Limited cleaning and a clear record are preferable to an irreversible new surface.",
            "Wall notes should apologize for every flake of paint.",
            "Parents prefer dust because it proves a mural is original."
          ], 1, "The speaker rejects a full repaint that could hide original paint and recommends limited cleaning, notes, and reversible materials."],
          ["ibt3-u-tk1q2", "listening-detail", "What does the slower plan leave alone?", [
            "The wall note",
            "Uncertain edges",
            "Every layer of loose dirt",
            "The parents' weekend schedule"
          ], 1, "The slower plan removes only loose dirt and leaves uncertain edges alone."],
          ["ibt3-u-tk1q3", "listening-detail", "How does the speaker interpret the wall note?", [
            "As an apology for a failed painting",
            "As a label that separates the artist's work from later care",
            "As a request to repaint the mural next year",
            "As a list of parents who paid for the work"
          ], 1, "He says the note is a label telling viewers which inches are the artist's and which are care."],
          ["ibt3-u-tk1q4", "listening-purpose", "Why does the speaker mention a future crew?", [
            "To show why notes and reversible materials should leave them a way back",
            "To argue that the current crew should hide its method",
            "To recommend that brightness be the only goal",
            "To explain why uncertain edges should be invented now"
          ], 0, "He says a future crew with a better method needs the notes and reversible materials as a way back."]
        ]),
        B.dialog("ibt3-u-tk2", "talk", [
          ["N", "Listen to a talk on a podcast about cooperation between roommates."],
          ["W", "A one-time choice and a repeated choice do not feel the same. Suppose two roommates will share a kitchen for one weekend only. Each may leave the dishes, hoping the other washes them. If both do that, the kitchen is a mess and both travel home annoyed. Neither expects a future favor, so the mess has no later price. Now stretch the stay to a full year. The same dishes return every night. A roommate who skips Tuesday teaches the other person something. On Wednesday the partner is less willing to wash an extra pot. Economists fold this into the prisoner's dilemma by saying repetition changes the payoff, but the everyday version is enough. Reputation is a memory of who did the chore. It does not require a contract. It requires another meeting. That is why a single group project is fragile, and a year of shared meals is more likely to settle into a turn-taking rule. The rule survives because breaking it would be remembered tomorrow."]
        ], [
          ["ibt3-u-tk2q1", "listening-gist", "What is the talk mainly about?", [
            "Why a repeated relationship makes cooperation easier to sustain",
            "How economists write a contract for every shared kitchen",
            "Why one weekend of travel always ruins a friendship",
            "How to wash pots more quickly than a roommate"
          ], 0, "The speaker contrasts a one-weekend kitchen with a year of shared meals and argues that future meetings make skipping costly."],
          ["ibt3-u-tk2q2", "listening-detail", "What does the speaker say a skipping roommate teaches the partner?", [
            "That a contract is required before any chore",
            "That Wednesday's extra pot is less attractive to wash",
            "That one weekend has a later legal price",
            "That economists will grade the dishes"
          ], 1, "She says that after a skipped Tuesday, the partner is less willing on Wednesday to wash an extra pot."],
          ["ibt3-u-tk2q3", "listening-detail", "What does the speaker mean by reputation here?", [
            "A formal contract posted on the kitchen wall",
            "A memory of who did the chore",
            "A grade given by an economist",
            "A one-time mess with no later meeting"
          ], 1, "She defines reputation as a memory of who did the chore, and says it does not require a contract."],
          ["ibt3-u-tk2q4", "listening-inference", "What does the speaker suggest about a project the partners will never repeat?", [
            "It is more fragile because a skipped turn will not be remembered tomorrow.",
            "It is more stable than a year of shared meals.",
            "It forces both people to take turns automatically.",
            "It removes the temptation to leave the work."
          ], 0, "A single project is called fragile, while a repeated situation settles into a rule because breaking it would be remembered tomorrow."]
        ])
      ])
    },
    writing: {
      sentences: [
        B.buildSentence("ibt3-bs1", "verb-tense", "Did you already return the audio guide?", "I", "before the desk closed", ["to the lobby", "returning it", "returned it"], ["returned it", "to the lobby"], "The guide has already been returned, so the past form 'returned' is required. 'Returning' cannot stand as the verb after 'I.'"),
        B.buildSentence("ibt3-bs2", "inversion", "Do visitors ever touch the frames?", "Rarely", "during a guided tour", ["touch a frame", "a visitor does", "does a visitor"], ["does a visitor", "touch a frame"], "After 'Rarely,' the auxiliary 'does' comes before the subject 'a visitor.'"),
        B.buildSentence("ibt3-bs3", "parallelism", "What does the workshop cover?", "It covers", "", ["and being honest", "written records,", "cleaning choices,", "and honest labels"], ["cleaning choices,", "written records,", "and honest labels"], "The list uses noun phrases. 'Being honest' is a different structure and does not match."),
        B.buildSentence("ibt3-bs4", "prepositions", "Where should I leave my backpack?", "Leave it", "", ["near the entrance", "inside to the locker", "inside the locker"], ["inside the locker", "near the entrance"], "'Inside' places the bag in the locker. 'Inside to' adds a preposition that does not belong."),
        B.buildSentence("ibt3-bs5", "conjunctions", "Why did the group miss the tour?", "We missed it", "", ["and the doors had closed", "because of the bus was late", "because the bus was late"], ["because the bus was late", "and the doors had closed"], "'Because' can introduce the clause 'the bus was late.' 'Because of' cannot."),
        B.buildSentence("ibt3-bs6", "subject-verb-agreement", "Are the gallery hours posted?", "The list of hours", "on the door", ["every Monday", "are posted", "is posted"], ["is posted", "every Monday"], "The subject is the singular noun 'list,' so the verb is 'is,' not 'are.'"),
        B.buildSentence("ibt3-bs7", "word-form", "Was the label helpful?", "The curator wrote", "", ["of the repair", "a carefully description", "a careful description"], ["a careful description", "of the repair"], "The noun 'description' takes the adjective 'careful,' not the adverb 'carefully.'"),
        B.buildSentence("ibt3-bs8", "articles", "Did you see the mural?", "", "after class", ["in the student union", "visited mural", "I visited the mural"], ["I visited the mural", "in the student union"], "The singular noun 'mural' needs an article, and the clause needs the subject 'I.'"),
        B.buildSentence("ibt3-bs9", "reduced-clauses", "Who must check a bag?", "Visitors", "must check it", ["into the galleries", "carry a large backpack", "carrying a large backpack"], ["carrying a large backpack", "into the galleries"], "The participle 'carrying' modifies 'visitors.' A finite verb 'carry' would leave the sentence with two main verbs."),
        B.buildSentence("ibt3-bs10", "conjunctions", "Can we both skip the dishes tonight?", "We can leave them", "", ["for both of us", "but the kitchen will be more worse tomorrow", "but the kitchen will be worse tomorrow"], ["but the kitchen will be worse tomorrow", "for both of us"], "'But' marks the contrast with a worse kitchen. 'More worse' is not a grammatical comparative.")
      ],
      email: {
        id: "ibt3-email",
        to: "gallery@campus.edu",
        subject: "Request to observe a care session",
        scenario: "You are taking Introduction to Museum Studies. Write to the campus gallery to ask permission to observe one conservation session for a class assignment.",
        bullets: [
          "Introduce your course and the date you hope to visit.",
          "Explain why observing the session would help your assignment.",
          "Ask what rules you must follow in the workroom."
        ],
        model: "Dear Gallery Staff,\n\nI am a student in Introduction to Museum Studies, and I am writing to ask whether I may observe one care session. Wednesday, October 14, from 9:00 to 10:00 would fit my class schedule, but another morning that week is also fine.\n\nMy assignment is to describe an ethical choice, such as how much of an old surface to clean and what a visitor should be told. Watching a real decision, without interrupting it, would give me a concrete example.\n\nCould you tell me the rules for a student observer? I am glad to stand where you direct, take pencil notes only, and avoid touching any object or tool. Thank you for considering the request.\n\nSincerely,\nSamir Shah"
      },
      discussion: {
        id: "ibt3-disc",
        course: "Museum Ethics",
        professor: "Dr. Helen Cho",
        prompt: "A faded mural in the student union could be repainted so that it looks new, or it could be stabilized and left with some age visible. Should the campus make the mural look new? Why?",
        students: [
          { name: "Rosa Nguyen", text: "Make it look new. The mural sits in a hallway that parents and new students use, and a dull wall sends a careless message. If the image can be repainted faithfully, more people will actually stop and look. Age can be documented in a photo. It does not all have to remain on the wall." },
          { name: "Eli Brooks", text: "Repainting the whole mural would replace the artist with our guess. Dust and small losses show that the wall has had a life. I would clean what is unsafe, leave the rest visible, and add a short note. A bright copy may look confident, but it is less truthful than the worn original." }
        ],
        model: "I would not make the mural look new. Eli is right that a full repaint can replace the artist with our guess, and a bright copy would hide which inches were original. Last year the gallery reprinted a faded poster label but left the poster itself alone, and the date on the new label made the difference obvious. The mural can follow that idea. Stabilize loose paint, clean only what is safe, and put a short note on the wall. Rosa's concern about a careless impression is fair, because parents do judge a hallway quickly. The note and a readable image answer that concern without inventing a surface. A photo archive can preserve today's appearance, so we do not need to paint over the wall in order to remember it."
      }
    },
    speaking: {
      repeat: {
        scenario: "You are at the campus gallery entrance. Listen to the guide and repeat each sentence.",
        voice: "W",
        sentences: [
          { id: "ibt3-rp1", text: "Welcome to the campus art gallery." },
          { id: "ibt3-rp2", text: "Please leave all large bags at the desk." },
          { id: "ibt3-rp3", text: "Photography is allowed only in the first room without flash." },
          { id: "ibt3-rp4", text: "Do not touch the frames or lean against the painted gallery walls." },
          { id: "ibt3-rp5", text: "The conservation talk begins at two in the lobby and lasts about forty minutes." },
          { id: "ibt3-rp6", text: "If you need to step out, please use the side door and avoid the viewing line." },
          { id: "ibt3-rp7", text: "After your visit, please return the audio guide to the front desk and take a map of the next exhibit." }
        ]
      },
      interview: {
        scenario: "A researcher is interviewing you about campus jobs. Answer each question from your own experience.",
        voice: "M",
        questions: [
          {
            id: "ibt3-iv1",
            text: "Have you had a campus job, or what kind of job would you want?",
            model: "I have not had a paid campus job yet. If I could choose, I would work at the library service desk for about eight hours a week. I already spend my evenings there, so the location fits my study routine. I would rather help people find rooms and return books than work in a noisy kitchen. A desk job would also let me read for a few minutes when the line is quiet. That combination is what I want while I am taking a full course load."
          },
          {
            id: "ibt3-iv2",
            text: "What is one difficult part of working while you study?",
            model: "The hard part is a shift that ends right before an evening class. Last fall I helped a friend cover a dining-hall shift, and I arrived at seminar with no time to review the reading. I could follow the discussion, but I could not quote the page we were asked about. A job is manageable when the hours are predictable. It becomes difficult when a swap or a late closing eats the only hour I had planned for reading. I need that buffer."
          },
          {
            id: "ibt3-iv3",
            text: "Should first-year students work during the term? Why or why not?",
            model: "I think many first-year students can work a little, but I would keep it under ten hours at the start. The first term already adds a new campus, new professors, and a heavier reading load. A short job can help with costs and can teach you to keep a schedule. A long job can crowd out sleep and the first round of exams. So I would not ban work. I would limit it until a student knows how long the courses actually take."
          },
          {
            id: "ibt3-iv4",
            text: "What is one change that would make campus jobs more useful for students?",
            model: "I would publish the weekly schedule two weeks ahead and protect the night before a common exam period. Students can plan a paper around a known shift. They cannot plan around a message that arrives the same morning. I would also let workers trade a shift in an app instead of begging a supervisor in person. That one change would make the job easier to combine with class. The work itself can stay the same. The calendar is what needs to be kinder."
          }
        ]
      }
    }
  });
})();

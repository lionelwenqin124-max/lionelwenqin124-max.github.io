(function () {
  var B = globalThis.TOEFL_BUILD;
  globalThis.TOEFL.ibt.push({
    id: "ibt-1",
    name: "iBT Practice Test 1",
    blurb: "Campus services, from housing and the library to the clinic, plus a psychology passage on the testing effect.",
    reading: {
      router: [
        B.ctw(
          "ibt1-r-ctw",
          "The campus services office stays open later during the first week of classes.",
          "Staff members help students finish housing paperwork before they collect printed copies during orientation week beginning early Monday morning outside the welcome tent."
        ),
        B.daily("ibt1-r-d1", "email", "Study room confirmation", {
          kicker: "Email",
          heading: "Room B-12 is confirmed",
          rows: [
            ["From", "Library Reservations"],
            ["To", "Jordan Lee"],
            ["Date", "Tuesday, April 7"],
            ["Subject", "Room B-12 is confirmed"]
          ],
          body: "Your booking for study room B-12 is confirmed for Thursday from 4:00 p.m. to 6:00 p.m. The room has a whiteboard and seats six. Please check in at the front desk within fifteen minutes of the start time, or the room may be given to another group. Food is not allowed, but drinks with lids are fine. If you need to cancel, use the library website before noon on Thursday."
        }, [
          ["ibt1-r-d1q1", "reading-main-idea", "What is the main purpose of the email?", [
            "To ask Jordan to lead a library workshop",
            "To confirm a room booking and state the rules",
            "To announce that every Thursday room is closed",
            "To advertise a new cafe inside the library"
          ], 1, "The email confirms the Thursday booking and then gives check-in, food, and cancellation rules."],
          ["ibt1-r-d1q2", "reading-detail", "What may happen if the group checks in late?", [
            "The booking is extended by one hour.",
            "The group is moved to a larger room.",
            "The room may be given to another group.",
            "The group must pay a late fee at the desk."
          ], 2, "The email says that if the group does not check in within fifteen minutes, the room may be given to another group."]
        ]),
        B.daily("ibt1-r-d2", "notice", "Night shuttle update", {
          kicker: "Notice",
          heading: "North Loop evening trips",
          rows: [
            ["Posted by", "Campus Transportation"],
            ["Effective", "Monday, April 13"]
          ],
          body: "The North Loop shuttle will leave the student center at 9:10 p.m. and 10:40 p.m. on weeknights. The 11:30 p.m. trip is canceled until further notice because of a driver shortage. Riders going to West Hall should board at the blue pole, not at the bookstore. Service still ends at the North Hall stop. Questions can be sent to shuttle@campus.edu."
        }, [
          ["ibt1-r-d2q1", "reading-detail", "Why is the 11:30 p.m. trip canceled?", [
            "There are not enough drivers.",
            "West Hall is closed for repairs.",
            "The blue pole was moved to the bookstore.",
            "The student center stop was removed."
          ], 0, "The notice gives the reason directly: the trip is canceled because of a driver shortage."],
          ["ibt1-r-d2q2", "reading-inference", "What can be inferred about a student who needs a ride after 10:40 p.m. this week?", [
            "The bookstore stop will add a later van.",
            "North Hall has been removed from the route.",
            "The driver shortage has already been solved.",
            "That student will need a plan other than the 11:30 trip."
          ], 3, "The 11:30 trip is canceled until further notice, so a rider who depended on it cannot use that trip this week."],
          ["ibt1-r-d2q3", "reading-vocab", "The word 'shortage' in the notice is closest in meaning to", [
            "schedule",
            "lack",
            "route",
            "delay"
          ], 1, "A driver shortage means there are not enough drivers, so 'lack' fits the context."]
        ]),
        B.academic("ibt1-r-ac", "The Testing Effect", [
          "Many students believe that rereading a chapter is the surest way to prepare for a quiz. The pages look familiar, and that feeling is easy to mistake for real learning. Psychologists who study memory have found a different pattern. When people try to recall information, they remember more of it later than when they spend the same time reading it again. This advantage is called the testing effect, and the activity that produces it is retrieval practice.",
          "In a typical experiment, one group reads a short passage several times. Another group reads it once and then writes down as much as possible without looking back. After a delay of several days, the second group usually recalls more facts. It had spent less time with the text, yet its score was higher. The effort of searching memory, even when the search feels difficult, appears to strengthen the path back to the information. Students who only reread often feel more confident, yet that confidence can be an illusion of fluency.",
          "The benefit is not limited to the exact questions used in practice. Learners who practice retrieval also do better on new questions about the same ideas. The effect grows when practice is spread across days and when learners soon check the correct answer."
        ], [
          ["ibt1-r-acq1", "reading-main-idea", "What is the main idea of the passage?", [
            "Rereading is the surest method because familiar pages prove that learning is complete.",
            "Highlighting a chapter strengthens memory more than writing from memory.",
            "Practicing recall leads to better memory than spending the same time rereading.",
            "Students should avoid quizzes because searching memory is too difficult to be useful."
          ], 2, "The passage defines the testing effect as the memory advantage of retrieval practice over rereading."],
          ["ibt1-r-acq2", "reading-detail", "In the experiment, which group recalled more facts after several days?", [
            "The group that read the passage once and then wrote from memory",
            "The group that read the passage several times",
            "The group that highlighted the passage before rereading it",
            "The group that waited several days before reading at all"
          ], 0, "The second group read once, wrote from memory, and usually recalled more facts after the delay."],
          ["ibt1-r-acq3", "reading-vocab", "The word 'strengthen' in the passage is closest in meaning to", [
            "shorten",
            "ignore",
            "copy",
            "reinforce"
          ], 3, "The search is said to strengthen the path back to the information, meaning it reinforces that path."],
          ["ibt1-r-acq4", "reading-inference", "What can be inferred about students who only reread?", [
            "They usually recall more after several days than students who write from memory.",
            "Their confidence may be greater than their later memory deserves.",
            "They spend less time with the text than the group that writes from memory.",
            "They receive a check that corrects every error before the delay."
          ], 1, "The passage says these students often feel more confident, yet that confidence can be an illusion of fluency."],
          ["ibt1-r-acq5", "reading-reference", "The word 'It' in the sentence 'It had spent less time with the text, yet its score was higher' refers to", [
            "a delay of several days",
            "the first group",
            "the second group",
            "the short passage"
          ], 2, "The previous sentence introduces the second group as the one that recalls more, and that group is what spent less time with the text."]
        ])
      ],
      lower: [
        B.ctw(
          "ibt1-l-ctw",
          "Students can borrow a spare charger from the library service desk.",
          "Library staff can explain every charging policy before providing extra spare cables during overnight study across campus buildings this semester without a fee."
        ),
        B.daily("ibt1-l-d1", "schedule", "Writing Center drop-in hours", {
          kicker: "Schedule",
          heading: "Writing Center drop-in hours",
          rows: [
            ["Monday", "10 a.m. to 2 p.m., tutors for science papers"],
            ["Tuesday", "2 p.m. to 6 p.m., tutors for lab reports"],
            ["Wednesday", "Closed for staff training"],
            ["Thursday", "10 a.m. to 4 p.m., any course paper"],
            ["Friday", "10 a.m. to noon, quick grammar checks only"]
          ],
          body: "Sign in at the door. Sessions last twenty minutes and are first come, first served. Bring a printed draft. Appointments are not required during these hours."
        }, [
          ["ibt1-l-d1q1", "reading-main-idea", "What is the schedule mainly for?", [
            "Showing when students can drop in for writing help",
            "Listing the fees for private editing appointments",
            "Announcing which science labs are closed",
            "Advertising jobs for new writing tutors"
          ], 0, "The heading and rows give drop-in days, times, and the kind of help offered each day."],
          ["ibt1-l-d1q2", "reading-detail", "What is special about Friday?", [
            "The center is closed for staff training.",
            "Tutors work only on science papers.",
            "Help is limited to quick grammar checks.",
            "Students must reserve a one-hour appointment."
          ], 2, "The Friday row limits help to quick grammar checks and ends at noon."]
        ]),
        B.daily("ibt1-l-d2", "messages", "A package at the mail center", {
          kicker: "Messages",
          heading: "Mail center",
          messages: [
            { from: "Sam", text: "The mail center emailed me. A package for you arrived, but they close at 4 today and I have lab until 5." },
            { from: "Riley", text: "Thanks. Is it the blue envelope from the registrar or a box? I need the enrollment letter before tomorrow." },
            { from: "Sam", text: "The notice says a small box from Campus Printing. The letter would be in an envelope, so this is probably your posters." },
            { from: "Riley", text: "That can wait. I will go Thursday morning when they open at 9. Please do not ask them to leave it in the lobby." }
          ]
        }, [
          ["ibt1-l-d2q1", "reading-detail", "What did the mail center receive for Riley?", [
            "A blue envelope from the registrar",
            "A small box from Campus Printing",
            "A key to a lobby locker",
            "A letter that must be picked up today"
          ], 1, "Sam reads the notice: the item is a small box from Campus Printing, not the registrar envelope."],
          ["ibt1-l-d2q2", "reading-inference", "What can be inferred about the enrollment letter?", [
            "Sam already left it in the lobby.",
            "Riley will pick it up before the center closes today.",
            "Campus Printing included it inside the box of posters.",
            "It is not the package that arrived today."
          ], 3, "Sam says the letter would be in an envelope, while the notice describes a box, and Riley then decides the box can wait."],
          ["ibt1-l-d2q3", "reading-vocab", "The word 'enrollment' in Riley's message is closest in meaning to", [
            "registration",
            "payment",
            "housing",
            "printing"
          ], 0, "An enrollment letter concerns official registration, which is what Riley needs before tomorrow."]
        ])
      ],
      upper: [
        B.ctw(
          "ibt1-u-ctw",
          "The learning center has revised its advice about preparing for cumulative exams.",
          "Careful retrieval during practice tests reliably builds stronger memory traces than passive review because the effort of recalling information exposes gaps that rereading often hides."
        ),
        B.academic("ibt1-u-ac", "When Retrieval Practice Helps Most", [
          "Retrieval practice is often praised as a general study method, yet the size of its benefit depends on conditions that are easy to overlook. When learners recall an idea and then check the right answer, they tend to remember that idea longer than learners who only reread it. The advantage usually grows after a delay. A quiz that feels disappointing on Tuesday may still raise the score on an exam later in the week. The struggle can be useful, because the effort rebuilds the memory.",
          "The gain is not identical for every kind of task. Facts that must be recognized are usually helped, and so are short explanations that students must produce in their own words. Students can sometimes transfer what they practiced to a new problem. That transfer is real, but it is smaller than the gain on a familiar question. Spacing the attempts across several days helps more than repeating them in a single sitting.",
          "Feedback should arrive soon enough to correct an error before the error starts to feel familiar. If a wrong answer is left uncorrected, a later recall can strengthen the mistake itself. For that reason, a low-stakes quiz with an immediate answer key is often more useful than another quiet hour of review."
        ], [
          ["ibt1-u-acq1", "reading-main-idea", "What is the main idea of the passage?", [
            "Any quiz raises scores equally, so the timing of practice does not matter.",
            "Retrieval practice helps most under particular conditions, including delay, spacing, and feedback.",
            "Rereading for a quiet hour is more reliable than a low-stakes quiz.",
            "Transfer to a new problem is larger than the gain on a familiar question."
          ], 1, "The passage argues that the benefit depends on conditions and then explains delay, task type, spacing, and feedback."],
          ["ibt1-u-acq2", "reading-detail", "According to the passage, what can happen if a wrong answer is left uncorrected?", [
            "The learner will transfer the idea to a harder problem.",
            "The Tuesday quiz will feel less disappointing.",
            "Spacing the attempts will no longer be possible.",
            "A later recall can make the mistake stronger."
          ], 3, "The last paragraph says a later recall can strengthen the mistake itself if the error is never corrected."],
          ["ibt1-u-acq3", "reading-vocab", "The word 'overlook' in the passage is closest in meaning to", [
            "fail to notice",
            "carefully measure",
            "publicly praise",
            "permanently remove"
          ], 0, "Conditions that are easy to overlook are conditions people fail to notice."],
          ["ibt1-u-acq4", "reading-reference", "The word 'it' in the sentence 'That transfer is real, but it is smaller than the gain on a familiar question' refers to", [
            "a new problem",
            "a familiar question",
            "that transfer",
            "the gain"
          ], 2, "'It' is the subject compared with the gain, so the antecedent is 'that transfer,' not the gain or the question."],
          ["ibt1-u-acq5", "reading-inference", "What can be inferred about a student who is unhappy with a Tuesday quiz?", [
            "The poor feeling means the quiz method has already failed.",
            "The same quiz may still help an exam later in the week.",
            "The student should replace the quiz with an hour of quiet rereading.",
            "The student cannot benefit unless the quiz items are identical to the exam."
          ], 1, "The passage says a quiz that feels disappointing on Tuesday may still raise the score on a later exam."]
        ])
      ]
    },
    listening: {
      router: B.choose([
        ["ibt1-r-ch1", "listening-purpose", "W", "Where is the shuttle stop for North Hall?", [
          "I ride it every morning at eight.",
          "It is the blue sign just past the library.",
          "The dining hall added soup today.",
          "She already renewed her campus card."
        ], 1, "The question asks for a location, and only the blue sign past the library answers it."],
        ["ibt1-r-ch2", "listening-inference", "M", "The card office line is out the door.", [
          "Then I should come back after lunch.",
          "I left my umbrella in the lab.",
          "Please submit the essay online tonight.",
          "The gallery opens at noon on Sunday."
        ], 0, "A line out the door means a long wait, so coming back later is a sensible response."],
        ["ibt1-r-ch3", "listening-idiom", "W", "I am swamped with housing forms today.", [
          "The nature trail is closed after the rain.",
          "Those forms are printed on blue paper.",
          "I can help you sort them after class.",
          "Swimming practice was canceled tonight."
        ], 2, "'Swamped' means overwhelmed with work, so an offer to help sort the forms fits."],
        ["ibt1-r-ch4", "listening-purpose", "M", "Could you hold my place in line while I grab my card?", [
          "The card machine is out of ink.",
          "I held a workshop last Tuesday.",
          "Your place on the team is still safe.",
          "Sure, I will stand here until you get back."
        ], 3, "He asks someone to keep his place, and only the last response agrees to do that."],
        ["ibt1-r-ch5", "listening-inference", "W", "This charger works only if you wiggle the cord.", [
          "Then I should ask for a different one.",
          "I left the meeting a few minutes early.",
          "The spare cord is stored in the closet.",
          "Chargers are sold at the campus bookstore."
        ], 0, "A charger that works only when the cord is wiggled is unreliable, so requesting another one follows."],
        ["ibt1-r-ch6", "listening-idiom", "M", "Let's call it a day at the service desk.", [
          "Today is Tuesday, not Wednesday.",
          "All right, I will lock the cabinet and head out.",
          "The day shift starts at seven.",
          "I called the desk about an hour ago."
        ], 1, "'Call it a day' means stop working, so locking up and leaving is the matching reply."],
        ["ibt1-r-ch7", "listening-purpose", "W", "Do you know whether the clinic takes walk-in visits?", [
          "I walked through the park this morning.",
          "The clinic is in the building next to the gym.",
          "She takes the bus to campus on Fridays.",
          "Yes, but you should arrive before four."
        ], 3, "The question asks if walk-ins are accepted, and the last response answers yes and adds a time limit."],
        ["ibt1-r-ch8", "listening-inference", "M2", "I would have printed the campus map, but the kiosk was down.", [
          "Maps are usually printed in color.",
          "The kiosk also sells coffee and tea.",
          "You can get a paper copy at the services desk.",
          "I downloaded the map on my phone last night."
        ], 2, "He could not print because the kiosk was not working, so another place to get the map is the useful reply."]
      ]).concat([
        B.dialog("ibt1-r-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "Hi, I reserved study room B-12 for Thursday at four, but the board lists another group."],
          ["M", "The booking is under Jordan Lee, and it starts at four-thirty, not four."],
          ["W", "Jordan is my roommate. I scanned my own card, so I expected to see my name."],
          ["M", "The system keeps the first card that is scanned. Room B-4 is open at four, but it seats only four people."],
          ["W", "There are six of us. Is a larger room open at five?"],
          ["M", "Room C-2 is free from five to seven, and it has a whiteboard. I can move you if you release B-12."],
          ["W", "Yes, please. I will tell the group about the later start."]
        ], [
          ["ibt1-r-cv1q1", "listening-gist", "What is the conversation mainly about?", [
            "Paying a late fee for a lost book",
            "Changing a study-room reservation",
            "Applying for a job at the library desk",
            "Reporting a broken whiteboard in room B-4"
          ], 1, "The speakers discover a booking problem and agree to move the group to room C-2."],
          ["ibt1-r-cv1q2", "listening-detail", "What is true of room C-2?", [
            "It is already booked under Jordan Lee.",
            "It seats only four people at four o'clock.",
            "It is free from five to seven and has a whiteboard.",
            "It will be closed for repairs on Thursday."
          ], 2, "The man says room C-2 is free from five to seven and has a whiteboard."]
        ]),
        B.dialog("ibt1-r-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "Excuse me, I lost my campus card somewhere in the library this morning."],
          ["M", "I can look up your account if you have a photo ID. Do you need a temporary card for today?"],
          ["W", "Yes. I have to pick up a package at the mail center before it closes at four."],
          ["M", "Your photo is already on file, so I can print a temporary card now. It works for seven days."],
          ["W", "Will the mail center accept it, or do they want the original card?"],
          ["M", "They accept the temporary card. If you find the old one, cut it up, because it will be turned off tonight."],
          ["W", "Thanks. I will check the lost-and-found desk on my way out."]
        ], [
          ["ibt1-r-cv2q1", "listening-gist", "What are the speakers mainly discussing?", [
            "How to replace a lost campus card for the week",
            "Why a mail package was returned to the sender",
            "Where to find a quiet desk in the library",
            "How to turn a student photo in to the yearbook"
          ], 0, "The woman lost her card, and the man explains the temporary card he can print."],
          ["ibt1-r-cv2q2", "listening-detail", "What will happen to the old card?", [
            "It will be mailed back from the library.",
            "It will keep working for seven more days.",
            "It will be turned off tonight.",
            "It will be accepted only at the mail center."
          ], 2, "The man tells her to cut up the old card because it will be turned off tonight."]
        ]),
        B.dialog("ibt1-r-an1", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["M", "Before you leave, please note a change to Friday's library workshop. It will meet in room 210 of the student center, not in the library lab. Bring a one-page draft if you want comments on organization. Students without a draft can still attend and listen. We will start at two and finish by three-fifteen. If you cannot come, the slides will be on the course site Monday morning."]
        ], [
          ["ibt1-r-an1q1", "listening-purpose", "Why does the speaker make the announcement?", [
            "To cancel Friday's workshop because the lab is closed",
            "To tell the class that the workshop has moved",
            "To assign a new research paper due on Monday",
            "To invite only students with finished drafts"
          ], 1, "He begins by noting a change and says the workshop will meet in the student center instead of the library lab."],
          ["ibt1-r-an1q2", "listening-detail", "What should a student bring in order to receive comments?", [
            "A laptop and the course slides",
            "A completed exam from last week",
            "A one-page draft",
            "A printed map of the library lab"
          ], 2, "He says to bring a one-page draft if you want comments on organization."]
        ]),
        B.dialog("ibt1-r-an2", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["W", "The card office will be in our building lobby today from three to four-thirty to clear enrollment holds. Bring your campus card and a photo ID. If your hold is an unpaid library fine, pay it online before you get in line, or the staff cannot clear it. Students studying abroad next term should also stop by, even with no hold. This visit will not be repeated this month."]
        ], [
          ["ibt1-r-an2q1", "listening-purpose", "What is the main purpose of the announcement?", [
            "To explain a lobby visit that can clear enrollment holds",
            "To announce that the library has canceled all fines",
            "To move today's class to the building lobby",
            "To describe how to apply for study abroad"
          ], 0, "The speaker tells the class that card-office staff will be in the lobby to clear holds and who should go."],
          ["ibt1-r-an2q2", "listening-detail", "What must a student with an unpaid library fine do first?", [
            "Wait until the visit is repeated next month",
            "Bring only a course schedule to the lobby",
            "Ask the instructor to remove the hold in class",
            "Pay the fine online before getting in line"
          ], 3, "She says to pay an unpaid library fine online before getting in line, or the staff cannot clear the hold."]
        ]),
        B.dialog("ibt1-r-tk1", "talk", [
          ["N", "Listen to a talk on a podcast about practice questions and memory."],
          ["W", "A study skills lab recently worked with two first-year classes. Both classes read the same short chapter on how memory works. One class was told to reread it that night. The other class closed the chapter and spent the same number of minutes writing questions and then answering them from memory. Three days later, both classes took a quiz they had not seen. The question-writing class scored higher, even on items that asked them to use an idea in a new example. Several students said the writing felt worse than rereading. They thought they were failing because they had to stop and search. The lab instructor pointed out that the search was the practice. She also noticed a limit. Students who never checked an answer key repeated a few wrong definitions on the quiz. The class that checked the key after each question made fewer of those repeated errors. The result does not mean that reading is useless. It means that reading, trying to remember, and checking quickly left a stronger trace than reading alone."]
        ], [
          ["ibt1-r-tk1q1", "listening-gist", "What is the talk mainly about?", [
            "Why first-year students should avoid quizzes for three days",
            "How writing and answering questions compared with rereading",
            "How to design a chapter about the history of memory research",
            "Why answer keys should be hidden until the final exam"
          ], 1, "The speaker compares a class that reread with a class that wrote and answered questions, then explains the result."],
          ["ibt1-r-tk1q2", "listening-detail", "When did the students take the quiz?", [
            "The same night they read the chapter",
            "Before either class had opened the chapter",
            "Three days after the study session",
            "Only after both classes had checked an answer key"
          ], 2, "The speaker says both classes took the quiz three days later."],
          ["ibt1-r-tk1q3", "listening-detail", "What happened when students did not check an answer key?", [
            "They refused to write any practice questions.",
            "They repeated a few wrong definitions on the quiz.",
            "They scored higher on the new-example items.",
            "They were moved into the rereading class."
          ], 1, "Students who never checked a key repeated a few wrong definitions, while the class that checked made fewer of those errors."],
          ["ibt1-r-tk1q4", "listening-inference", "What does the speaker imply about students who felt they were failing during practice?", [
            "Their discomfort showed that rereading would have been better.",
            "They should have waited three days before writing any questions.",
            "The search that felt bad was actually the useful practice.",
            "They made more repeated errors than the students who felt calm."
          ], 2, "Students thought they were failing because they had to search, but the instructor said that search was the practice, and their class scored higher."]
        ])
      ]),
      lower: B.choose([
        ["ibt1-l-ch1", "listening-purpose", "M", "Could you tell me how to get a number at the clinic desk?", [
          "Take one from the red machine and wait in the chairs.",
          "The clinic added a new doctor last year.",
          "I already picked up my prescription.",
          "Numbers are printed in the course packet."
        ], 0, "He asks for the procedure, and only the red machine and the chairs tell him what to do."],
        ["ibt1-l-ch2", "listening-idiom", "W", "I am tied up until three, so I cannot meet earlier.", [
          "Then let's meet at the desk right after three.",
          "You should tie the package with stronger string.",
          "The three o'clock shuttle leaves from North Hall.",
          "I was busy yesterday morning too."
        ], 0, "'Tied up' means busy, so meeting after three responds to the schedule she gave."],
        ["ibt1-l-ch3", "listening-inference", "M2", "The writing tutor is out sick, and nobody else is free.", [
          "I will come back tomorrow instead of waiting.",
          "The tutor lives near West Hall.",
          "Sick notes belong in the top folder.",
          "I finished my draft on Sunday night."
        ], 0, "If the tutor is unavailable and no substitute is free, leaving and returning later is the logical response."],
        ["ibt1-l-ch4", "listening-purpose", "W", "What time does the mail center open on Thursday?", [
          "I mailed a letter to my parents.",
          "Packages over ten pounds need a form.",
          "It opens at nine, earlier than on Friday.",
          "The center is next to the bookstore."
        ], 2, "The question asks for an opening time, and only the nine o'clock response supplies one."],
        ["ibt1-l-ch5", "listening-idiom", "M", "Getting a same-day card is a long shot this late.", [
          "We can still ask, but do not count on it.",
          "The shot clinic is down the hall.",
          "Same-day shipping costs extra.",
          "I took a long walk after class."
        ], 0, "'A long shot' means success is unlikely, so the reply not to count on it matches."],
        ["ibt1-l-ch6", "listening-inference", "W2", "If we miss the ten-forty loop, the next ride is the night van.", [
          "The loop is painted on the gym floor.",
          "Then we should leave the library by ten-thirty.",
          "I like sitting near the van window.",
          "Night classes were canceled in March."
        ], 1, "Missing the ten-forty loop means a less convenient ride, so leaving by ten-thirty would catch the loop."],
        ["ibt1-l-ch7", "listening-purpose", "M", "Would you mind showing me where to sign the housing form?", [
          "The form asks for your hall and room number.",
          "I do not mind cold weather.",
          "Sign at the bottom of the second page.",
          "Housing forms were due last Friday."
        ], 2, "He asks where to sign, and the bottom of the second page is the only location."]
      ]).concat([
        B.dialog("ibt1-l-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "The North Loop already left, and I am still at the student center. Is there another way back to West Hall?"],
          ["W", "The last loop was at ten-forty. A night van is available, but you must reserve it online."],
          ["M", "Can I reserve a seat now for eleven-thirty?"],
          ["W", "Yes, if a seat is open. It stops only at the student center and West Hall."],
          ["M", "What if the other rider is late?"],
          ["W", "The driver waits five minutes and then goes. If you miss it, you need a taxi, and the campus will not pay."],
          ["M", "I will book the seat now. Thanks."]
        ], [
          ["ibt1-l-cv1q1", "listening-gist", "What is the man's problem?", [
            "He lost his transportation reservation page.",
            "He missed the last shuttle and needs a ride to West Hall.",
            "He wants the campus to pay for a taxi tonight.",
            "He cannot find the student center stop."
          ], 1, "He is still at the student center after the North Loop left and asks how to get back to West Hall."],
          ["ibt1-l-cv1q2", "listening-detail", "How long will the night-van driver wait?", [
            "Until eleven-thirty exactly",
            "Until every West Hall rider arrives",
            "Five minutes",
            "Until the campus agrees to pay the fare"
          ], 2, "The woman says the driver waits five minutes and then goes."]
        ]),
        B.dialog("ibt1-l-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "I am here for a drop-in visit, but I only have notes, not a draft."],
          ["M", "Friday drop-in time is for quick grammar checks, and the tutor needs a printed page."],
          ["W", "My lab report is due Monday. Could someone talk through the outline?"],
          ["M", "Not this hour. Outline talks are on Tuesday afternoon. You can return then, or print a page and stay for twenty minutes."],
          ["W", "The lobby printer is out of paper. Is there another one?"],
          ["M", "Use the printer behind the front desk. Bring your campus card. A short page is free during tutoring."],
          ["W", "I will print the page and come right back."]
        ], [
          ["ibt1-l-cv2q1", "listening-purpose", "Why does the woman go to the desk?", [
            "To ask whether she can get help without a printed draft",
            "To turn in a finished lab report before Monday",
            "To apply for a job as a student worker",
            "To move her Tuesday appointment to Friday"
          ], 0, "She says she came for a drop-in visit but has only notes, and then asks if an outline talk is still possible."],
          ["ibt1-l-cv2q2", "listening-detail", "When can students discuss an outline?", [
            "During Friday drop-in hours",
            "On Tuesday afternoon",
            "Only after the lab report is graded",
            "While the lobby printer is being repaired"
          ], 1, "The man says outline conversations are on Tuesday afternoon, not during the Friday hour."]
        ]),
        B.dialog("ibt1-l-an1", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["M", "The campus library sent this reminder for our class. Fine amnesty week starts Monday. If you return an overdue book by Friday, the late fee for that book will be cleared. The offer does not cover lost books or damaged equipment, such as a missing calculator. Place returns in the outdoor slot if the desk is busy. Fees that remain after Friday can still block enrollment next term. Check your library account tonight so you know which items qualify."]
        ], [
          ["ibt1-l-an1q1", "listening-purpose", "Why does the speaker mention fine amnesty week?", [
            "To warn students that every library fee has been increased",
            "To explain how returning overdue books can clear late fees",
            "To assign a reading about calculators and lab equipment",
            "To close the outdoor return slot until Friday"
          ], 1, "He tells the class that books returned by Friday will have their late fees cleared, and he adds the limits."],
          ["ibt1-l-an1q2", "listening-detail", "Which items are not included in the offer?", [
            "Books that are overdue but undamaged",
            "Books placed in the outdoor slot",
            "Lost books and damaged equipment",
            "Fees that were already paid last term"
          ], 2, "He says the offer does not cover lost books or damaged equipment, such as a missing calculator."]
        ]),
        B.dialog("ibt1-l-an2", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["W", "Facilities just emailed instructors about a storm warning after six tonight. The North Loop will stop at five-thirty instead of running the usual late trips. If you live off the main campus, please leave after this class or arrange a ride before five. The library and the student center will close at six. My in-person office hours will move online this evening, and the link is already on the course page."]
        ], [
          ["ibt1-l-an2q1", "listening-gist", "What is the announcement mainly about?", [
            "A new evening bus route to North Hall",
            "Changes caused by a storm warning tonight",
            "The permanent closing of the student center",
            "A homework link that replaces the next exam"
          ], 1, "The speaker describes the storm warning and the earlier shuttle, building closings, and online office hours that follow from it."],
          ["ibt1-l-an2q2", "listening-detail", "When will the North Loop stop tonight?", [
            "At five-thirty",
            "At six, with the library",
            "After the usual late trips",
            "When office hours move online"
          ], 0, "She says the North Loop will stop at five-thirty instead of running the usual late trips."]
        ])
      ]),
      upper: B.choose([
        ["ibt1-u-ch1", "listening-inference", "W", "The move-in photo would settle this, but nobody can find it.", [
          "Then the file may not be enough to decide the charge.",
          "I took a photo of the dining hall yesterday.",
          "Move-in day is always the last Friday in August.",
          "The camera shop closed early on Sunday."
        ], 0, "If the photo that would settle the dispute is missing, the remaining file is not enough to decide the charge."],
        ["ibt1-u-ch2", "listening-idiom", "M", "Let's touch base on Thursday after you try those practice questions.", [
          "The base of the lamp is cracked.",
          "Thursday's practice field is reserved.",
          "All right, I will bring the questions I missed.",
          "I already touched the form you signed."
        ], 2, "'Touch base' means check in briefly, so bringing the missed questions on Thursday fits."],
        ["ibt1-u-ch3", "listening-purpose", "W2", "I was hoping the desk could reprint my card before the mail center closes.", [
          "The mail center sells cards after four.",
          "Bring a photo ID, and the reprint takes about five minutes.",
          "I hoped the lecture would end early too.",
          "Your old card is in the lost-and-found box."
        ], 1, "She wants a reprint in time, and the reply tells her what to bring and how long the reprint takes."]
      ]).concat([
        B.dialog("ibt1-u-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "I was charged for a scratch on my desk, but the mark was there when I moved in."],
          ["M", "Your move-in form says nothing about the desk, and the empty-room photo shows no scratch."],
          ["W", "I never got that photo. I told my resident advisor in September, and she said she would note it."],
          ["M", "There is no advisor note in the file. You can appeal by Friday, but without proof from move-in week the charge usually stays."],
          ["W", "My only photo was taken last night, after I saw the bill."],
          ["M", "That shows the scratch now, not when it appeared. A message from the advisor would be stronger than a new picture."],
          ["W", "I will ask her today."]
        ], [
          ["ibt1-u-cv1q1", "listening-gist", "What problem are the speakers discussing?", [
            "A missing key to the residence hall",
            "A disagreement about a damage charge",
            "A request for a new desk before Friday",
            "A photo class taught by the resident advisor"
          ], 1, "The woman is disputing a charge for a scratch, and the man explains what the file shows and how an appeal works."],
          ["ibt1-u-cv1q2", "listening-inference", "What does the man imply about last night's photo?", [
            "It proves the scratch was present at move-in.",
            "It is weaker evidence than a note from the advisor.",
            "It must be submitted instead of an appeal.",
            "It shows that the empty-room camera failed in September."
          ], 1, "He says the new photo does not show when the scratch appeared and that a message from the advisor would be stronger."]
        ]),
        B.dialog("ibt1-u-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "I read the chapter four times, but I still went blank on the quiz."],
          ["W", "On that last reading, were you testing yourself or just looking at the pages?"],
          ["M", "Just looking. They seemed familiar, so I thought I knew them."],
          ["W", "Familiar print is not the same as explaining an idea with the book closed. Tonight, write five questions, answer from memory, and then check."],
          ["M", "That sounds slow. My dining-hall shift starts at eight."],
          ["W", "Do two questions before the shift and three after. Bring the missed ones on Thursday."],
          ["M", "All right. I will try it, even if it feels worse than reading."]
        ], [
          ["ibt1-u-cv2q1", "listening-purpose", "Why does the woman ask how the student read the chapter?", [
            "To find out whether he was actually practicing recall",
            "To learn which edition of the chapter he bought",
            "To decide whether his dining-hall shift can be canceled",
            "To compare his quiz score with the rest of the class"
          ], 0, "She asks whether he was testing himself or only looking, because familiar pages had not prepared him to answer."],
          ["ibt1-u-cv2q2", "listening-detail", "What does the woman tell him to do before his shift?", [
            "Reread the chapter a fifth time",
            "Answer two questions from memory",
            "Bring all five questions to the dining hall",
            "Skip the quiz review until Thursday"
          ], 1, "She tells him to do two questions before the shift and the other three after."]
        ]),
        B.dialog("ibt1-u-tk1", "talk", [
          ["N", "Listen to a talk on a podcast about highlighting and memory."],
          ["M", "The learning center keeps a basket of used notebooks, and many pages are bright with highlighter. Students say a marked page feels finished. We explain the feeling in plain words. The page looks easy, so the mind treats the idea as known. Ease of reading is not the same as being able to recall the idea later. We tried a small exercise with volunteers from a chemistry class. For eight minutes, one group highlighted a section. The other group closed the book, said the steps of a process out loud, and then peeked to check. A week later, the speaking group remembered more steps. Many of them had felt less sure on the practice day. The highlighting group felt calmer and scored lower. I am not telling students to throw away their markers. I am telling them to close the notebook afterward and see what they can say without it. A missing step is the part worth studying, not the whole chapter again."]
        ], [
          ["ibt1-u-tk1q1", "listening-gist", "What is the main point of the talk?", [
            "Chemistry students should highlight every step of a process.",
            "A page that looks familiar can feel known without being remembered.",
            "Markers should be banned because they damage library books.",
            "Eight minutes of reading is enough to prepare for any exam."
          ], 1, "The speaker contrasts the calm feeling of highlighting with poorer recall a week later and advises students to try recalling without the notebook."],
          ["ibt1-u-tk1q2", "listening-detail", "How long did each group practice?", [
            "Eight minutes",
            "One week",
            "Until the notebook basket was full",
            "For the whole evening before the exam"
          ], 0, "He says each group spent eight minutes, either highlighting or saying the steps."],
          ["ibt1-u-tk1q3", "listening-detail", "What did the speaking group do after saying the steps?", [
            "They highlighted the section in a new color.",
            "They peeked at the book to check.",
            "They threw their markers into the basket.",
            "They waited a week before checking anything."
          ], 1, "The speaking group said the steps with the book closed and then peeked to check."],
          ["ibt1-u-tk1q4", "listening-inference", "What does the speaker suggest about feeling calm while highlighting?", [
            "It is a reliable sign that the steps will be remembered.",
            "It shows that eight minutes was too long.",
            "It does not guarantee better memory a week later.",
            "It means the student should reread the whole chapter."
          ], 2, "The highlighting group felt calmer but scored lower a week later, so calmness was not evidence of better memory."]
        ]),
        B.dialog("ibt1-u-tk2", "talk", [
          ["N", "Listen to a talk on a podcast about spacing study sessions."],
          ["W", "A language instructor on our campus changed one homework habit and kept everything else the same. For one unit, students drilled thirty new words in a single forty-minute block on Monday. For the next unit, they drilled the same number of words for about thirteen minutes on Monday, Wednesday, and Friday. The total time matched. The Friday quiz in the spaced unit came two days after the last short session, just as the other quiz came after a delay. Scores were higher for the spaced unit, especially on items that asked students to use a word in a sentence rather than pick it from a list. Students complained that Wednesday felt harder. They had forgotten some Monday words and had to work to get them back. The instructor called that struggle useful because the class was rebuilding the memory instead of rereading a fresh list. There was one caution. A few students checked no answers and practiced the same wrong translation three times. Their errors became easy to produce. Spacing helped the students who found out, on each short day, whether the word they produced was right."]
        ], [
          ["ibt1-u-tk2q1", "listening-gist", "What is the talk mainly about?", [
            "Why a language department replaced quizzes with word lists",
            "A comparison of one long practice session and shorter sessions across days",
            "How to write example sentences for a Friday vocabulary quiz",
            "Why students should avoid checking translations"
          ], 1, "The speaker describes one forty-minute drill versus three shorter drills and reports that the spaced unit scored higher."],
          ["ibt1-u-tk2q2", "listening-detail", "On which days did the spaced practice occur?", [
            "Monday only",
            "Tuesday, Wednesday, and Thursday",
            "Monday, Wednesday, and Friday",
            "Friday and the following Monday"
          ], 2, "The spaced unit used about thirteen minutes on Monday, Wednesday, and Friday."],
          ["ibt1-u-tk2q3", "listening-detail", "What happened to students who never checked their answers?", [
            "They scored higher on sentence items than on list items.",
            "They practiced the same wrong translation more than once.",
            "They were moved back into the forty-minute Monday group.",
            "They forgot fewer Monday words by Wednesday."
          ], 1, "A few students checked no answers and practiced the same wrong translation three times, so the errors became easy to produce."],
          ["ibt1-u-tk2q4", "listening-purpose", "Why does the speaker mention the Wednesday complaints?", [
            "To show that the harder feeling came from rebuilding a fading memory",
            "To argue that the instructor should have canceled the Friday quiz",
            "To prove that thirteen minutes is too short for thirty words",
            "To explain why the total practice time did not match"
          ], 0, "Students had forgotten some Monday words and had to work to recover them, and the instructor called that struggle useful."]
        ])
      ])
    },
    writing: {
      sentences: [
        B.buildSentence("ibt1-bs1", "verb-tense", "Have you already emailed the housing office?", "I", "this morning", ["about the heater", "sending the message", "sent the message"], ["sent the message", "about the heater"], "The reply needs the past form 'sent' because the email has already gone out this morning."),
        B.buildSentence("ibt1-bs2", "inversion", "Is the clinic usually this crowded?", "Rarely", "before noon", ["stretch out the door", "the line does", "does the line"], ["does the line", "stretch out the door"], "After 'Rarely' at the start of the sentence, the auxiliary 'does' comes before the subject."),
        B.buildSentence("ibt1-bs3", "parallelism", "What can the service desk help me with?", "The staff can", "", ["and to print a map", "reserve a locker,", "renew a card,", "and print a map"], ["renew a card,", "reserve a locker,", "and print a map"], "The three helps are base verbs in a list. 'To print' breaks that pattern."),
        B.buildSentence("ibt1-bs4", "prepositions", "Where should I leave the completed form?", "Put it", "", ["beside to the front desk", "in the blue tray", "beside the front desk"], ["in the blue tray", "beside the front desk"], "'In' locates the form in the tray, and 'beside' locates the tray. 'Beside to' uses an extra preposition."),
        B.buildSentence("ibt1-bs5", "conjunctions", "Why did you miss the orientation tour?", "I missed it", "", ["and the group had left", "because of my bus was late", "because my bus was late"], ["because my bus was late", "and the group had left"], "'Because' introduces the clause 'my bus was late.' 'Because of' cannot introduce that clause."),
        B.buildSentence("ibt1-bs6", "subject-verb-agreement", "Are the workshop times posted?", "The list of times", "on the website", ["every Sunday", "are posted", "is posted"], ["is posted", "every Sunday"], "The subject is the singular noun 'list,' so the verb is 'is posted,' not 'are posted.'"),
        B.buildSentence("ibt1-bs7", "word-form", "Was the advisor helpful?", "She gave", "", ["of the refund rules", "a clearly explanation", "a clear explanation"], ["a clear explanation", "of the refund rules"], "'Explanation' is a noun, so it needs the adjective 'clear,' not the adverb 'clearly.'"),
        B.buildSentence("ibt1-bs8", "articles", "Did you see a nurse today?", "", "before lunch", ["with the nurse", "I had an appointment", "with nurse"], ["I had an appointment", "with the nurse"], "The singular countable noun 'nurse' needs an article here. 'With nurse' leaves it out."),
        B.buildSentence("ibt1-bs9", "reduced-clauses", "Who should check in at the desk?", "Students", "should check in first", ["after ten o'clock", "arrive for a blood test", "arriving for a blood test"], ["arriving for a blood test", "after ten o'clock"], "The participle 'arriving' modifies 'students.' A finite verb 'arrive' cannot fill that slot."),
        B.buildSentence("ibt1-bs10", "verb-tense", "Will the shuttle still be running at midnight?", "It", "by then", ["running", "usually stopping", "usually stops"], ["usually stops", "running"], "A present habit uses 'stops,' and 'stops running' is the grammatical verb phrase. 'Stopping' cannot be the main verb here.")
      ],
      email: {
        id: "ibt1-email",
        to: "housing@campus.edu",
        subject: "Heater broken in North Hall 214",
        scenario: "You live in North Hall, room 214. The heater has been broken since Monday. Write an email to the housing office.",
        bullets: [
          "Describe the problem with your room.",
          "Explain how the problem has affected your studying.",
          "Request a repair time or a temporary room."
        ],
        model: "Dear Housing Office,\n\nI am writing about the heater in North Hall, room 214. It stopped working on Monday, and the room has been very cold since then. I reported the problem on the housing website on Tuesday, but nobody has inspected it yet.\n\nThe cold makes it hard to study at my desk in the evening. I have been walking to the library after dinner, which takes about an hour, and I have a midterm next week.\n\nCould you send a technician on Thursday after 2 p.m., or give me a temporary room until the heater is fixed? I can meet someone at the door. Thank you for your help.\n\nSincerely,\nAlex Kim"
      },
      discussion: {
        id: "ibt1-disc",
        course: "Introduction to Psychology",
        professor: "Dr. Elena Vargas",
        prompt: "Some instructors give frequent low-stakes quizzes. Others think quizzes increase anxiety and prefer students to reread their notes. Should frequent quizzes be a regular part of a college course? Why?",
        students: [
          { name: "Maya Chen", text: "Frequent quizzes help because they make you practice remembering instead of just recognizing notes. I used to reread my slides and feel ready, then forget the details on the exam. A short quiz each week would show me what I actually know while I still have time to fix it." },
          { name: "Owen Blake", text: "Quizzes mostly add stress. When they are graded, students memorize small facts and skip the bigger ideas. I learn more when I reread a chapter and explain it to a friend. Teachers can offer practice questions, but those questions should not be graded or constant." }
        ],
        model: "I agree with Maya that frequent quizzes can help, as long as the stakes stay low. When I reread my notes, the material looks familiar and I stop too early. A quiz makes me try to remember, which shows the gaps. Last month I gave myself a ten-minute quiz before a psychology test and found that I could not explain two theories I had highlighted twice. I spent that evening on only those theories, and the exam felt clearer. Owen is right that a heavily graded quiz can create stress and push students toward tiny facts. That is why I would keep the quizzes short and worth very little. The point is practice, not punishment. Used that way, a weekly quiz supports learning instead of replacing it."
      }
    },
    speaking: {
      repeat: {
        scenario: "You are at the student health clinic front desk. Listen to the receptionist and repeat each sentence.",
        voice: "W",
        sentences: [
          { id: "ibt1-rp1", text: "Please sign in on this tablet." },
          { id: "ibt1-rp2", text: "The nurse will call your name very shortly." },
          { id: "ibt1-rp3", text: "Bring your campus card to the window before the visit." },
          { id: "ibt1-rp4", text: "If you feel dizzy, tell the nurse before she leaves the room." },
          { id: "ibt1-rp5", text: "Afternoon appointments are running about fifteen minutes late because of an earlier clinic emergency." },
          { id: "ibt1-rp6", text: "You can wait in the chairs by the window or step outside and return at three." },
          { id: "ibt1-rp7", text: "After the visit, stop at the front desk so we can print a note for your professor about the absence." }
        ]
      },
      interview: {
        scenario: "You have volunteered for a short research interview about how students study. Answer each question from your own experience.",
        voice: "W",
        questions: [
          {
            id: "ibt1-iv1",
            text: "Tell me about one way you usually prepare for an exam.",
            model: "Usually I close my notes and write down everything I can remember from the chapter. Then I open the book and check what I missed. I only restudy those parts, instead of reading the whole chapter again. Last week I did that for a biology quiz, once on Tuesday and again on Thursday. It showed me three terms I thought I knew but could not define. That was more useful than highlighting, because highlighting never made me pull the idea out of memory."
          },
          {
            id: "ibt1-iv2",
            text: "Describe a time when a study method did not work well for you.",
            model: "In my history course last fall, I reread my notes three times the night before the midterm. The pages felt familiar, so I stopped and went to sleep. During the exam I recognized the topics, but I could not explain the causes in my own words. I left two short-answer items almost blank. After that I started writing questions and answering them without looking. The next quiz was not perfect, but I could tell what I actually knew the night before."
          },
          {
            id: "ibt1-iv3",
            text: "Do you think students should quiz themselves, or is rereading enough? Why?",
            model: "I think students should quiz themselves. Rereading is comfortable, but it mostly tells you that the page looks known. A self-quiz is harder, and that difficulty is the point. When I cannot answer, I find the gap while I still have time to fix it. Rereading can come first, just to get the basic idea. After that, closing the book and answering a few questions does more for me. If the quiz has low stakes, it does not have to be scary."
          },
          {
            id: "ibt1-iv4",
            text: "Should colleges teach study skills during the first year? Why or why not?",
            model: "Yes, I think they should, especially in the first term. A lot of new students work hard but use methods that feel productive without building memory. A short workshop on how to self-test and how to space practice would help before the first midterms. It should be practical, with students trying the method on their own course notes. If it is optional, the students who need it most may skip it. I would make one session part of orientation and leave extra practice open."
          }
        ]
      }
    }
  });
})();

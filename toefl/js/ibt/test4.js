(function () {
  var B = globalThis.TOEFL_BUILD;
  globalThis.TOEFL.ibt.push({
    id: "ibt-4",
    name: "iBT Practice Test 4",
    blurb: "Campus health notices, how nineteenth-century sewers reduced urban disease, and why ocean tides rise and fall.",
    reading: {
      router: [
        B.ctw(
          "ibt4-r-ctw1",
          "The student health service is located on the first floor of the campus center.",
          "Students needing a checkup should bring an identification card plus their class schedule when they arrive this week before noon today."
        ),
        B.daily("ibt4-r-n1", "notice", "Flu Vaccine Clinic Moved", {
          kicker: "Campus notice",
          rows: [
            ["Date", "Wednesday, October 7"],
            ["Time", "9:00 a.m. to 3:00 p.m."],
            ["Place", "Student Center, room 120"],
            ["Cost", "Free for enrolled students"]
          ],
          body: "The clinic will not be held in the gym. Bring a student identification card. Times that were already booked are still reserved. Walk-in students are welcome after 1:00 p.m. If you have a fever that morning, stay home and write to health@campus.edu to choose a new time."
        }, [
          ["ibt4-r-n1q1", "reading-main-idea", "What is the main point of the notice?", [
            "The flu clinic has moved, and students should follow the updated rules.",
            "The gym will stay closed for the entire month.",
            "Students must pay before they can receive a vaccine.",
            "The health service will stop offering flu shots."
          ], 0, "The notice gives a new place and time and tells students what to bring and who may walk in."],
          ["ibt4-r-n1q2", "reading-detail", "When may students come without a reserved time?", [
            "After 1:00 p.m.",
            "Only before 9:00 a.m.",
            "Any time on Thursday",
            "Only if they already have a fever"
          ], 0, "The notice says walk-in students are welcome after 1:00 p.m."],
          ["ibt4-r-n1q3", "reading-inference", "What should a student who wakes up with a fever on Wednesday do?", [
            "Stay home and email the health service for another time.",
            "Go to the gym instead of room 120.",
            "Arrive early without an identification card.",
            "Send a friend to receive the shot."
          ], 0, "The notice tells students with a fever that morning to stay home and write for a new time."]
        ]),
        B.daily("ibt4-r-e1", "email", "Appointment reminder", {
          kicker: "Email",
          rows: [
            ["To", "Sam Rivera"],
            ["From", "Campus Health Service"],
            ["Subject", "Physical on Friday at 10:00 a.m."]
          ],
          body: "This message reminds you of your physical on Friday at 10:00 a.m. Please bring your student card and the health history form attached here. Come ten minutes early if you still need a printed copy. Reply if you need a different time. The visit, including the wait, usually takes about forty minutes."
        }, [
          ["ibt4-r-e1q1", "reading-detail", "What should Sam bring to the visit?", [
            "A student card and the health history form",
            "A payment receipt and a gym pass",
            "Only a printed class schedule",
            "A note from a professor"
          ], 0, "The email asks Sam to bring the student card and the attached health history form."],
          ["ibt4-r-e1q2", "reading-vocab", "In the email, the word \"reminds\" is closest in meaning to", [
            "helps someone remember",
            "cancels a meeting",
            "sends a bill",
            "changes a doctor"
          ], 0, "A reminder is a message sent so the person will not forget the appointment."]
        ]),
        B.academic("ibt4-r-ac1", "How Nineteenth-Century Sewers Made Cities Healthier", [
          "Before the middle of the nineteenth century, many growing cities dumped human waste into open gutters, courtyards, and nearby rivers. Households often drew drinking water from wells and street pumps that stood close to those dirty places. Cholera and typhoid returned year after year. People could not see the germs that caused the illnesses, yet they could see that sickness was worse in crowded blocks with poor drainage.",
          "Engineers in cities such as London then built large underground sewers. London built a main sewer network, and it carried waste away from homes. The pipes were sloped so rain and household water washed the waste toward a river downstream, rather than leaving it in the street. Closed water mains were laid at the same time, and public pumps were moved away from old pits. Clean drinking water and waste finally traveled in separate paths.",
          "The work was uneven. Wealthy streets sometimes received pipes years before poor neighborhoods did. Even so, once a district was connected, deaths from waterborne disease tended to fall. Historians treat that fall, along with maps of who became ill, as strong evidence that removing sewage from daily life made cities safer. The practical rule was simple. Keep waste out of the water people drink, and fewer residents will become seriously ill."
        ], [
          ["ibt4-r-ac1q1", "reading-main-idea", "What is the passage mainly about?", [
            "How sewers and separate water pipes helped cities reduce disease",
            "How modern laboratories identify cholera germs",
            "Why wealthy streets refused to join public projects",
            "How rivers were moved to make room for houses"
          ], 0, "The passage explains that carrying waste away from drinking water made cities healthier."],
          ["ibt4-r-ac1q2", "reading-detail", "Before the new sewers, where did many cities put human waste?", [
            "In gutters, courtyards, and nearby rivers",
            "In closed pipes under every street",
            "In sealed tanks inside each house",
            "On farms far from the city"
          ], 0, "The first paragraph says waste went into open gutters, courtyards, and nearby rivers."],
          ["ibt4-r-ac1q3", "reading-vocab", "The word \"waterborne\" is closest in meaning to", [
            "carried by water",
            "caused by cold weather",
            "limited to children",
            "treated with medicine"
          ], 0, "The passage connects these deaths with dirty drinking water, so waterborne means spread by water."],
          ["ibt4-r-ac1q4", "reading-reference", "The word \"it\" in the sentence \"London built a main sewer network, and it carried waste away from homes\" refers to", [
            "the main sewer network",
            "the river downstream",
            "the rain",
            "the street"
          ], 0, "The singular subject just before \"it\" is the main sewer network, and that network carried the waste."],
          ["ibt4-r-ac1q5", "reading-inference", "What can be inferred about a poor neighborhood that was still waiting for pipes?", [
            "Its drop in waterborne deaths had probably not happened yet.",
            "It was already as healthy as the wealthy streets.",
            "It had never had cholera or typhoid.",
            "It got clean water before it got sewers."
          ], 0, "Deaths fell once a district was connected, and poor neighborhoods often received pipes later."]
        ])
      ],
      lower: [
        B.ctw(
          "ibt4-r-ctw2",
          "The pharmacy inside the health center fills student prescriptions on weekdays.",
          "Please place refill orders before noon so staff can prepare every bottle that same afternoon without extra delay after lunch today."
        ),
        B.daily("ibt4-r-s1", "schedule", "Counseling Drop-in Hours", {
          kicker: "Weekly schedule",
          rows: [
            ["Tuesday", "Noon to 4:00 p.m."],
            ["Thursday", "Noon to 4:00 p.m."],
            ["Place", "Health Building, room 210"],
            ["Standing visits", "Ask at the front desk"]
          ],
          body: "No appointment is needed for a first conversation during these hours. If you want the same counselor each week, the desk will set a standing time. Visits are confidential. After 4:00 p.m., students in crisis should call the nurse line on the health website."
        }, [
          ["ibt4-r-s1q1", "reading-main-idea", "What is the schedule mainly announcing?", [
            "When students can come to counseling without an appointment",
            "How to become a counselor at the university",
            "A new fee for every health visit",
            "The closing of the health building"
          ], 0, "The schedule lists drop-in hours and says no appointment is needed for a first conversation."],
          ["ibt4-r-s1q2", "reading-detail", "Where are the drop-in hours held?", [
            "Health Building, room 210",
            "The campus gym",
            "The student center lobby",
            "An off-campus clinic"
          ], 0, "The place line says Health Building, room 210."],
          ["ibt4-r-s1q3", "reading-inference", "A student who wants the same counselor every week should", [
            "ask the front desk to set a standing time",
            "arrive only after 4:00 p.m.",
            "call the nurse line instead of visiting",
            "skip the first conversation"
          ], 0, "The schedule says the desk will set a standing time for students who want the same counselor."]
        ]),
        B.daily("ibt4-r-m1", "messages", "Pharmacy messages", {
          kicker: "Text messages",
          messages: [
            { from: "Leah", text: "Is my prescription ready? The nurse said it would be filled by noon." },
            { from: "Campus Pharmacy", text: "Yes. It has been ready since 11:30. Bring your student card and sign the pickup sheet. Take it with a snack, not on an empty stomach." },
            { from: "Leah", text: "If it bothers my stomach, should I skip the next dose?" },
            { from: "Campus Pharmacy", text: "Do not skip a dose on your own. Call us before five today, or call the nurse line after we close." }
          ]
        }, [
          ["ibt4-r-m1q1", "reading-detail", "Since when has the prescription been ready?", [
            "Since 11:30",
            "Since yesterday evening",
            "It is not ready yet",
            "Only after five o'clock"
          ], 0, "The pharmacy says the prescription has been ready since 11:30."],
          ["ibt4-r-m1q2", "reading-inference", "If the medicine upsets Leah's stomach after the pharmacy closes, she should", [
            "call the nurse line instead of skipping a dose",
            "stop the medicine until next week",
            "ask a roommate to change the dose",
            "return the bottle without calling"
          ], 0, "The pharmacy says not to skip a dose alone and to use the nurse line after closing."]
        ])
      ],
      upper: [
        B.ctw(
          "ibt4-r-ctw3",
          "A campus study followed student absences during the last flu season.",
          "Analysts compared full attendance records before vaccination began against later figures showing substantial improvement across most residence halls during winter months."
        ),
        B.academic("ibt4-r-ac2", "Why Ocean Tides Rise and Fall", [
          "Ocean tides are the regular rise and fall of the sea along a coast. The main cause is the gravity of the Moon. The Moon pulls on Earth, and the pull is slightly stronger on the ocean that faces the Moon than on the ocean on the far side. That difference stretches the sea into two wide bulges. As Earth turns, a shore passes through each bulge, so most coasts have two high tides and two low tides each day.",
          "The Sun pulls on the oceans as well. Around a new moon or a full moon, the Sun, the Moon, and Earth line up, and the two pulls add together. This alignment creates spring tides, which have a larger range: the high tide is higher, and the low tide is lower. When the Sun and the Moon pull at right angles, the forces partly cancel. Those weaker tides are called neap tides.",
          "A wide, shallow bay can squeeze an incoming tide into a much higher rise. A small enclosed sea may show only a modest change. Strong winds and low air pressure can also lift water above the predicted level. The basic schedule still comes from the Moon and the Sun, which is why a tide table can tell sailors when the water will be high."
        ], [
          ["ibt4-r-ac2q1", "reading-main-idea", "What is the passage mainly explaining?", [
            "Why sea level regularly rises and falls, and what changes the size of that change",
            "How sailors build boats that can cross a bay",
            "Why the Moon produces the seasons",
            "How weather maps are drawn each morning"
          ], 0, "The passage gives the Moon as the main cause and then explains the Sun, alignment, and coastal shape."],
          ["ibt4-r-ac2q2", "reading-detail", "How many high tides do most coasts have each day?", [
            "Two",
            "One",
            "Four",
            "None on days with a new moon"
          ], 0, "Most coasts pass through each bulge, so they have two high tides and two low tides each day."],
          ["ibt4-r-ac2q3", "reading-vocab", "The word \"modest\" is closest in meaning to", [
            "fairly small",
            "extremely dangerous",
            "perfectly regular",
            "easily predicted by wind"
          ], 0, "A modest change is contrasted with a much higher rise, so modest means limited or small."],
          ["ibt4-r-ac2q4", "reading-reference", "The phrase \"This alignment\" refers to", [
            "the Sun, the Moon, and Earth lining up",
            "a shore passing through a bulge",
            "strong winds blowing toward land",
            "a tide table printed for sailors"
          ], 0, "The previous sentence says the Sun, the Moon, and Earth line up, and that lining up creates spring tides."],
          ["ibt4-r-ac2q5", "reading-inference", "Why might a sailor who studies only the Moon's phase still be surprised by the water in a wide, shallow bay?", [
            "The bay can push the same tide much higher than the open coast.",
            "The Moon does not affect water inside a bay.",
            "Spring tides never occur in shallow water.",
            "Wind cancels every tide the Moon creates."
          ], 0, "The Moon and Sun set the schedule, but the passage says a wide, shallow bay can squeeze a tide into a higher rise."]
        ])
      ]
    },
    listening: {
      router: B.choose([
        ["ibt4-l-ch1", "listening-inference", "M", "The clinic line is already out the door.", [
          "I did not know they were that busy today.",
          "The library fine is two dollars.",
          "Yes, I passed the chemistry quiz.",
          "Please submit the essay online."
        ], 0, "Out the door means the clinic is crowded, so a remark about the crowd fits."],
        ["ibt4-l-ch2", "listening-purpose", "W", "Could you tell me where students sign in?", [
          "The clipboard is on the front counter.",
          "I have not eaten lunch.",
          "My class was canceled yesterday.",
          "The pool opens at six."
        ], 0, "She is asking for the sign-in place, and the clipboard answer gives it."],
        ["ibt4-l-ch3", "listening-idiom", "M", "I have been under the weather since Monday.", [
          "I hope you feel better soon.",
          "The forecast says it will rain.",
          "You should bring a warmer coat.",
          "The weather station is near the gym."
        ], 0, "Under the weather means feeling ill."],
        ["ibt4-l-ch4", "listening-purpose", "W", "Would you mind holding my place while I fill out this form?", [
          "Sure, I will stand right here.",
          "The form is due next month.",
          "I already saw the doctor.",
          "No, the pharmacy is closed."
        ], 0, "She asks someone to save her place, and agreeing to stay does that."],
        ["ibt4-l-ch5", "listening-inference", "M2", "I brought my student card, but I left the referral letter at home.", [
          "You may need that letter before they can see you.",
          "The gym is on the other side of campus.",
          "Congratulations on finishing the race.",
          "I prefer tea to coffee."
        ], 0, "Leaving the letter at home suggests he may not have a paper the clinic requires."],
        ["ibt4-l-ch6", "listening-idiom", "W2", "After two days in bed, I am finally back on my feet.", [
          "I am glad you are feeling well enough to be up.",
          "The shoes are under the chair.",
          "The meeting is on the second floor.",
          "Please stay in your seat."
        ], 0, "Back on one's feet means recovered enough to be active again."],
        ["ibt4-l-ch7", "listening-inference", "M", "If the pharmacy closes at five, we only have about ten minutes.", [
          "Then we should go there now.",
          "The exam is next week.",
          "I already renewed my books.",
          "The museum is free on Sunday."
        ], 0, "Little time before closing means they need to leave soon."],
        ["ibt4-l-ch8", "listening-purpose", "W", "Let me know if this waiting room feels too cold.", [
          "It is comfortable, thank you.",
          "I missed the bus this morning.",
          "The chapter is about rivers.",
          "My password has expired."
        ], 0, "She invites a comment about the temperature, and the reply gives one."]
      ]).concat([
        B.dialog("ibt4-l-cv1", "conversation", [
          ["N", "Listen to a conversation between a student and a clinic receptionist."],
          ["M", "Hi, I have a physical on Thursday, but my lab meets then. Can I move it?"],
          ["W", "Thursday afternoon is full. Friday at ten is open, or Monday at two."],
          ["M", "Friday at ten works. Do I need anything besides my student card?"],
          ["W", "Bring the card and the health form from your email. If you cannot print it, come ten minutes early and we will print a copy."],
          ["M", "I can print it tonight. Will the visit run past eleven? I have class then."],
          ["W", "Plan on about forty minutes, including the wait. Ten o'clock should still leave you enough time."]
        ], [
          ["ibt4-l-cv1q1", "listening-gist", "Why does the student talk to the receptionist?", [
            "He needs to move his physical to another time.",
            "He wants to drop his laboratory class.",
            "He is paying a bill from last month.",
            "He needs a new student card."
          ], 0, "He says his lab meets during Thursday's physical and asks to move it."],
          ["ibt4-l-cv1q2", "listening-detail", "What should the student bring besides his student card?", [
            "The health form from his email",
            "A note from his lab instructor",
            "A payment receipt",
            "His Monday class schedule"
          ], 0, "The receptionist tells him to bring the card and the health form from his email."]
        ]),
        B.dialog("ibt4-l-cv2", "conversation", [
          ["N", "Listen to a conversation between two students."],
          ["W", "My roommate has a fever, and we share a kitchen. I am not sure I should stay there tonight."],
          ["M", "The health notice said people with a fever should stay in their rooms and wear a mask in the hall."],
          ["W", "She thinks it is only a cold, but she has not gone to the clinic. I could sleep at my sister's apartment."],
          ["M", "That might be safer. You could also call the nurse line and ask what they recommend for roommates."],
          ["W", "I will call before I decide, and I will wipe the counters either way."]
        ], [
          ["ibt4-l-cv2q1", "listening-gist", "What are the students discussing?", [
            "Whether the woman should stay in the room she shares with a sick roommate",
            "How to cook a large meal for the dorm",
            "Which class the woman should drop",
            "A weekend trip they have already planned"
          ], 0, "They talk about the roommate's fever and whether the woman should sleep somewhere else."],
          ["ibt4-l-cv2q2", "listening-inference", "What does the man suggest the woman ask the nurse line?", [
            "What roommates of a sick student should do",
            "How to get a key to her sister's apartment",
            "Which mask color the notice requires",
            "Whether a cold always becomes the flu"
          ], 0, "He tells her to ask the nurse line what they recommend for roommates."]
        ]),
        B.dialog("ibt4-l-an1", "announcement", [
          ["N", "Listen to an announcement in the student center."],
          ["W", "The flu clinic will not be in the gym tomorrow. It has moved to room 120 in the student center and will run from nine to three. Bring your student identification card. Shots are free for enrolled students. If you already booked a time, that time is still reserved. Walk-in visits are welcome after one o'clock."]
        ], [
          ["ibt4-l-an1q1", "listening-gist", "What is the main purpose of the announcement?", [
            "To tell students that the flu clinic has a new location",
            "To cancel flu shots for the rest of the term",
            "To close the student center at noon",
            "To announce a fee for identification cards"
          ], 0, "The speaker says the clinic will not be in the gym and gives the new room."],
          ["ibt4-l-an1q2", "listening-detail", "What is true about students who already booked a time?", [
            "Their reserved time is still kept.",
            "They must book again at the gym.",
            "They can come only after one o'clock.",
            "They must pay for the shot."
          ], 0, "The speaker says a booked time is still reserved."]
        ]),
        B.dialog("ibt4-l-an2", "announcement", [
          ["N", "Listen to an announcement from campus dining."],
          ["M", "Please note a change for Wednesday lunch. The chicken soup on the menu will not be served, because the supplier recalled that batch. We will serve vegetable soup instead. Students with questions about allergens can check the folder by the entrance or ask the manager. The rest of the menu is unchanged."]
        ], [
          ["ibt4-l-an2q1", "listening-purpose", "Why does the speaker mention the supplier?", [
            "To explain why the chicken soup will not be served",
            "To advertise jobs at the soup company",
            "To say that all soups have been canceled",
            "To move Wednesday lunch to another building"
          ], 0, "The chicken soup is off the menu because the supplier recalled that batch."],
          ["ibt4-l-an2q2", "listening-detail", "What will be served instead of chicken soup?", [
            "Vegetable soup",
            "The same soup from a new supplier",
            "No lunch at all",
            "Only items from the folder"
          ], 0, "The speaker says they will serve vegetable soup instead."]
        ]),
        B.dialog("ibt4-l-tk1", "talk", [
          ["N", "Listen to part of a talk in a health class."],
          ["M", "A fever is a rise in body temperature during the body's response to infection. A control center in the brain normally holds temperature near a set point. When chemicals from the immune system reach that center, the set point moves higher. You may feel cold and shiver. Shivering makes heat, so your temperature climbs toward the new set point. A higher temperature can slow some germs and speed parts of the immune response. Still, a very high fever, or a fever that lasts many days, is a reason to see a clinician. Medicines that lower fever mainly make a person more comfortable. They do not remove the cause. The infection comes first, and the body then changes its set point. Feeling cold means the temperature is still rising. Once the new level is reached, shivering often stops and the person feels hot. Rest and fluids support the body while this happens."]
        ], [
          ["ibt4-l-tk1q1", "listening-gist", "What is the talk mainly about?", [
            "How a fever develops and what the feelings of cold and heat mean",
            "How to build a thermometer at home",
            "Why winter weather causes every illness",
            "Which medicine removes every kind of infection"
          ], 0, "The speaker explains the set point, shivering, and what those feelings signal."],
          ["ibt4-l-tk1q2", "listening-detail", "Why may a person shiver during a fever?", [
            "Shivering produces heat while the temperature is rising.",
            "The room has suddenly become colder than the outdoors.",
            "Shivering shows that the fever has already ended.",
            "The person has forgotten to drink water."
          ], 0, "The speaker says shivering makes heat so the temperature can climb."],
          ["ibt4-l-tk1q3", "listening-detail", "What does the speaker say about medicines that lower fever?", [
            "They mainly make the person more comfortable.",
            "They always remove the cause of the illness.",
            "They should never be used.",
            "They work only while a person is shivering."
          ], 0, "He says those medicines mainly add comfort and do not remove the cause."],
          ["ibt4-l-tk1q4", "listening-inference", "If shivering stops and the person suddenly feels hot, what is probably true?", [
            "The temperature has reached the new set point.",
            "The infection has completely ended.",
            "The room, not the illness, caused the fever.",
            "The person should start hard exercise."
          ], 0, "The speaker says shivering often stops once the new level is reached, and the person then feels hot."]
        ])
      ]),
      lower: B.choose([
        ["ibt4-l-ch9", "listening-purpose", "M", "Can you point me toward the lab?", [
          "Go down this hall and turn left.",
          "I took biology last year.",
          "The soup is vegetable today.",
          "My appointment was on Friday."
        ], 0, "He asks for directions, and the reply gives them."],
        ["ibt4-l-ch10", "listening-inference", "W", "I skipped breakfast, and now I feel dizzy.", [
          "You should sit down and have some water.",
          "The library closes at nine.",
          "Your essay earned a high score.",
          "The train leaves from track two."
        ], 0, "Skipping food and feeling dizzy calls for rest and something to drink."],
        ["ibt4-l-ch11", "listening-idiom", "M2", "Do not jump the gun; the lab results are not back yet.", [
          "All right, I will wait for the report.",
          "The starter pistol is in the gym.",
          "I already jumped over the fence.",
          "Guns are not allowed on campus."
        ], 0, "Jump the gun means act too soon, so waiting for the results fits."],
        ["ibt4-l-ch12", "listening-purpose", "W2", "Mind if I open a window?", [
          "Please do. It is stuffy in here.",
          "The window was installed in 1990.",
          "I finished the reading.",
          "My major is history."
        ], 0, "She asks permission to open a window, and the reply gives it."],
        ["ibt4-l-ch13", "listening-inference", "M", "This cough medicine makes me very sleepy.", [
          "Then you should not drive right after you take it.",
          "The cough drops are on sale.",
          "Your paper is too long.",
          "The theater starts at eight."
        ], 0, "A medicine that causes sleepiness is a reason to avoid driving."],
        ["ibt4-l-ch14", "listening-idiom", "W", "The shot was a piece of cake.", [
          "I am glad it was so easy.",
          "I would like some dessert.",
          "The bakery is next door.",
          "Please cut the cake now."
        ], 0, "A piece of cake means something that was easy."],
        ["ibt4-l-ch15", "listening-inference", "M", "My appointment was at two, and it is already two thirty.", [
          "You should tell the person at the desk.",
          "Two thirty is a good time for lunch.",
          "The clock in the hall is new.",
          "I have a class at two on Friday."
        ], 0, "He is late, so checking in with the desk is the useful response."]
      ]).concat([
        B.dialog("ibt4-l-cv3", "conversation", [
          ["N", "Listen to a conversation between a student and a pharmacist."],
          ["W", "Hi, I am here to pick up a prescription for Mina Cole."],
          ["M", "I have it. It has been ready since yesterday. Please show me a student card and sign this sheet."],
          ["W", "Here is my card. The label says to take the medicine with food. Is a snack enough?"],
          ["M", "Yes. Just do not take it on an empty stomach. If it upsets you, call us before you skip a dose."],
          ["W", "You close at five, right? I may have a question after lab."],
          ["M", "We close at five today. The nurse line answers later if you need advice tonight."]
        ], [
          ["ibt4-l-cv3q1", "listening-gist", "Why did the student come to the pharmacy?", [
            "To pick up a prescription",
            "To ask for a job application",
            "To change the pharmacy's closing time",
            "To return a damaged bottle"
          ], 0, "Her first line says she is there to pick up a prescription."],
          ["ibt4-l-cv3q2", "listening-detail", "What does the pharmacist say about food?", [
            "A snack is enough, but an empty stomach is not.",
            "The medicine must be taken with a full dinner.",
            "Food will make the medicine weaker.",
            "The student should skip food until tomorrow."
          ], 0, "He says a snack is enough and tells her not to take it on an empty stomach."]
        ]),
        B.dialog("ibt4-l-cv4", "conversation", [
          ["N", "Listen to a conversation between a student and a coach."],
          ["M", "Coach, the clinic said I may practice on Monday, but I should not jump yet."],
          ["W", "Then you will use the bike and do easy passing drills. I do not want you in a full game this week."],
          ["M", "May I still travel with the team on Saturday if I only watch?"],
          ["W", "Yes, if you are off the pain medicine that makes you sleepy. Bring the clinic note so the trainer can file it."],
          ["M", "The note is on my phone. My ankle is stiff in the morning, but the swelling is down."],
          ["W", "Stiffness is expected. Stop any drill that causes sharp pain, and tell the trainer."]
        ], [
          ["ibt4-l-cv4q1", "listening-detail", "What must the student do if he travels on Saturday?", [
            "Be off the sleepy pain medicine and bring the clinic note",
            "Play in the full game",
            "Jump during warm-ups",
            "Leave his phone at the clinic"
          ], 0, "The coach allows him to travel if he is off that medicine and brings the note."],
          ["ibt4-l-cv4q2", "listening-purpose", "Why does the coach mention sharp pain?", [
            "To tell him when he should stop a drill",
            "To cancel Monday's practice",
            "To explain how the trainer files notes",
            "To move the Saturday trip"
          ], 0, "She says to stop any drill that causes sharp pain and to tell the trainer."]
        ]),
        B.dialog("ibt4-l-an3", "announcement", [
          ["N", "Listen to an announcement from the counseling center."],
          ["W", "This week the counseling center will hold drop-in hours on Tuesday and Thursday from noon to four. No appointment is needed for a first conversation. If you want a regular weekly time, the front desk will schedule one. We are on the second floor of the health building. All visits are confidential."]
        ], [
          ["ibt4-l-an3q1", "listening-gist", "What is the announcement mainly about?", [
            "Drop-in counseling hours this week",
            "A new location for the health building",
            "Fees for confidential records",
            "The closing of the front desk"
          ], 0, "The speaker gives the days and hours for drop-in counseling."],
          ["ibt4-l-an3q2", "listening-detail", "How can a student get a regular weekly time?", [
            "By asking the front desk to schedule one",
            "By arriving only on Friday",
            "By calling after the center is closed",
            "By skipping the first conversation"
          ], 0, "The speaker says the front desk will schedule a regular weekly time."]
        ]),
        B.dialog("ibt4-l-an4", "announcement", [
          ["N", "Listen to an announcement at the campus gym."],
          ["M", "The swimming pool will be closed on Thursday for cleaning and tile repair. It will reopen on Friday at six in the morning. The weight room and the locker rooms will stay open on Thursday. Students in a swim class will receive a land workout by email. We are sorry for the short notice."]
        ], [
          ["ibt4-l-an4q1", "listening-gist", "Why is the speaker making the announcement?", [
            "To say the pool will be closed on Thursday",
            "To cancel every gym service for the week",
            "To move swim class to Friday at six",
            "To introduce a new weight-room fee"
          ], 0, "The main news is that the pool is closed Thursday for cleaning and repair."],
          ["ibt4-l-an4q2", "listening-detail", "What will stay open on Thursday?", [
            "The weight room and the locker rooms",
            "The pool and the tile shop",
            "Only the email office",
            "No part of the gym"
          ], 0, "The speaker says the weight room and locker rooms will stay open."]
        ])
      ]),
      upper: B.choose([
        ["ibt4-l-ch16", "listening-idiom", "W", "The doctor told me to take it easy for a few days.", [
          "So you should avoid hard exercise for now.",
          "The exam will be easy.",
          "Please take the books back today.",
          "Easy Street is near the campus."
        ], 0, "Take it easy means rest and avoid strenuous activity."],
        ["ibt4-l-ch17", "listening-inference", "M", "I would have gone to the clinic, but that seminar was half my grade.", [
          "You put the class ahead of the appointment.",
          "You already finished the seminar.",
          "The clinic canceled the seminar.",
          "Half the students went to the clinic."
        ], 0, "He skipped the clinic because the seminar mattered so much to his grade."],
        ["ibt4-l-ch18", "listening-purpose", "W2", "I am calling to ask whether Dr. Shah has a cancellation tomorrow morning.", [
          "Let me check the schedule and see.",
          "Dr. Shah teaches in the history department.",
          "The morning paper is sold out.",
          "Please cancel my meal plan."
        ], 0, "She wants to know about an open appointment, so checking the schedule answers her."]
      ]).concat([
        B.dialog("ibt4-l-cv5", "conversation", [
          ["N", "Listen to a conversation between a student and a professor."],
          ["W", "Professor Ahmed, I missed the quiz because I was at the clinic. I have a note. May I take a makeup?"],
          ["M", "The syllabus allows a makeup for a documented visit. Send me the note today, and you can take it Friday at four."],
          ["W", "Friday at four is during my lab. Is there another time?"],
          ["M", "Come at eight thirty on Monday, before class. I cannot offer a later time, because I post the grades that afternoon."],
          ["W", "Monday works. The quiz is only on chapter three, right? I missed the review."],
          ["M", "Yes, chapter three only. The review slides are on the course page. Please read them before you come."]
        ], [
          ["ibt4-l-cv5q1", "listening-purpose", "Why does the student go to the professor?", [
            "To ask for a makeup quiz after a clinic visit",
            "To drop the laboratory course",
            "To complain about chapter three",
            "To change Friday's lab time"
          ], 0, "She missed the quiz for a clinic visit and asks to take a makeup."],
          ["ibt4-l-cv5q2", "listening-inference", "What can be inferred about Monday afternoon?", [
            "The professor will be posting grades and will not give a later quiz.",
            "The clinic will close for the rest of the day.",
            "Chapter three will be taught for the first time.",
            "The lab instructor will give the makeup."
          ], 0, "He refuses a later time because he posts the grades that afternoon."]
        ]),
        B.dialog("ibt4-l-cv6", "conversation", [
          ["N", "Listen to a conversation between two students."],
          ["M", "The council wants a health fee of thirty dollars each term. I would pay it if the clinic stayed open later."],
          ["W", "We already pay a service fee, and I do not know what it funds. A new fee needs a clear list."],
          ["M", "The proposal would hire another nurse and keep the clinic open until seven. It now closes at five, when my shift ends."],
          ["W", "Evening hours would matter to me. If the money only pays for posters, I will vote no."],
          ["M", "There is a forum on Wednesday. Let us ask them to show each budget line."]
        ], [
          ["ibt4-l-cv6q1", "listening-gist", "What are the students talking about?", [
            "Whether a proposed health fee is worth paying",
            "How to design posters for the clinic",
            "Which nurse should work the night shift",
            "A forum about raising tuition"
          ], 0, "They discuss a thirty-dollar health fee and what the money would buy."],
          ["ibt4-l-cv6q2", "listening-inference", "What would most likely make the woman support the fee?", [
            "Proof that it would add evening clinic hours",
            "A plan to spend the money on posters",
            "Closing the clinic at five",
            "Keeping the current service fee secret"
          ], 0, "She says evening hours would matter and that she would vote no if the money only paid for posters."]
        ]),
        B.dialog("ibt4-l-tk2", "talk", [
          ["N", "Listen to part of a talk in a biology class."],
          ["W", "When you exercise, your muscles release heat and your temperature starts to rise. The body has two quick ways to move that heat out. Blood vessels in the skin widen, so more warm blood flows near the surface and heat leaves into the air. That is why a face turns red on a hard run. Sweat glands also release water onto the skin. As the water evaporates, it uses heat and cools the blood just underneath. These tools work best when the air can carry moisture away. On a dry day, sweat evaporates quickly. On a humid day, sweat stays on the skin and removes less heat, so the temperature inside may keep climbing. That is why athletes drink water and take shade breaks in muggy weather. Clothing and pace matter too. A light, loose shirt lets air reach the skin. A sudden sprint can make heat faster than the skin can release it. Slowing down gives cooling time to catch up. The system is ordinary physics: blood flow and evaporation."]
        ], [
          ["ibt4-l-tk2q1", "listening-gist", "What is the main topic of the talk?", [
            "How the body releases heat during exercise",
            "How to train for a sprint race",
            "Why faces turn red from embarrassment",
            "How humidity is measured in a laboratory"
          ], 0, "The speaker explains blood flow, sweat, and the conditions that help or hinder cooling."],
          ["ibt4-l-tk2q2", "listening-detail", "Why does a face turn red on a hard run?", [
            "More warm blood flows near the surface of the skin.",
            "The runner is wearing a shirt that is too loose.",
            "Shade makes the skin change color.",
            "Evaporation stops as soon as the run begins."
          ], 0, "Widened vessels bring warm blood near the surface, which makes the face red."],
          ["ibt4-l-tk2q3", "listening-detail", "What problem does humidity create?", [
            "Sweat stays on the skin and removes less heat.",
            "The body stops producing sweat.",
            "Blood vessels close and trap cold air.",
            "Athletes no longer need water."
          ], 0, "On a humid day, sweat does not evaporate well, so it removes less heat."],
          ["ibt4-l-tk2q4", "listening-inference", "What would the speaker most likely advise during a sudden sprint on a muggy day?", [
            "Slow down so cooling can catch up, and use shade and water.",
            "Wear a heavier shirt to hold the sweat in.",
            "Keep sprinting because humidity improves evaporation.",
            "Ignore thirst until the temperature falls at night."
          ], 0, "She says muggy weather calls for water and shade, and slowing down gives cooling time to catch up."]
        ]),
        B.dialog("ibt4-l-tk3", "talk", [
          ["N", "Listen to part of a talk in an earth science class."],
          ["M", "Many people say summer is warmer because Earth is closer to the Sun. For the Northern Hemisphere, that idea does not fit. Earth is actually a little closer to the Sun in January. Seasons come from tilt. Earth's axis leans, and the lean stays pointed the same way as Earth travels around the Sun. In northern summer, the North Pole tilts toward the Sun. Sunlight then hits northern ground more directly, and days last longer. More direct light and more hours of light produce more heating. Six months later, that pole tilts away. The same sunlight arrives at a low angle and spreads over a wider area. Days are shorter, so the ground has less time to warm. The Southern Hemisphere does the opposite at the same time. The tilt itself changes very little from year to year. What changes is which half of Earth leans toward the Sun. That fact explains both the length of the day and the strength of the noonday light."]
        ], [
          ["ibt4-l-tk3q1", "listening-gist", "What is the speaker's main point?", [
            "Seasons come from Earth's tilt, not from being closer to the Sun in summer.",
            "Earth is closest to the Sun during northern summer.",
            "The Southern Hemisphere has no seasons.",
            "Noon sunlight is equally strong every month."
          ], 0, "He rejects the closer-to-the-Sun idea and explains tilt, day length, and direct light."],
          ["ibt4-l-tk3q2", "listening-detail", "When is Earth a little closer to the Sun?", [
            "In January",
            "During northern summer",
            "Only in the Southern Hemisphere",
            "Every day at noon"
          ], 0, "He says Earth is a little closer to the Sun in January."],
          ["ibt4-l-tk3q3", "listening-inference", "What would a student in the Southern Hemisphere experience during northern summer?", [
            "The opposite season, with that hemisphere tilted away from the Sun",
            "The same long, hot days as the north",
            "No change in day length",
            "A year without noon sunlight"
          ], 0, "He says the Southern Hemisphere does the opposite at the same time."],
          ["ibt4-l-tk3q4", "listening-detail", "What changes over the year, according to the speaker?", [
            "Which half of Earth leans toward the Sun",
            "The amount of tilt, which swings widely",
            "The size of the Sun",
            "The direction of Earth's axis in space"
          ], 0, "The tilt changes very little; what changes is which half leans toward the Sun."]
        ])
      ])
    },
    writing: {
      sentences: [
        B.buildSentence("ibt4-w-b1", "verb-tense", "Did you visit the clinic yesterday?", "", "", ["yesterday", "the clinic", "visit", "Yes,", "visited", "I"], ["Yes,", "I", "visited", "the clinic", "yesterday"], "Use the past form visited with yesterday, not the base form visit."),
        B.buildSentence("ibt4-w-b2", "inversion", "Does the health center ever open on Sunday?", "", "", ["the center", "does", "on Sunday", "Rarely", "open", "the center does"], ["Rarely", "does", "the center", "open", "on Sunday"], "A sentence beginning with Rarely uses question order: does plus the subject."),
        B.buildSentence("ibt4-w-b3", "parallelism", "What can students get at the health fair?", "They can get", "", ["and", "health advice", "advising", "a vaccine,", "a checkup,"], ["a checkup,", "a vaccine,", "and", "health advice"], "The list needs matching nouns. Advising does not match checkup and vaccine."),
        B.buildSentence("ibt4-w-b4", "prepositions", "Where should I take this form?", "", "", ["by Friday", "to", "into", "the desk", "Take", "the form"], ["Take", "the form", "to", "the desk", "by Friday"], "Something is taken to a desk. Into does not fit this destination."),
        B.buildSentence("ibt4-w-b5", "conjunctions", "The line was long. Did people stay?", "", "", ["stayed", "Because of", "was long,", "people", "Although", "the line"], ["Although", "the line", "was long,", "people", "stayed"], "Although introduces the contrast. Because of cannot be followed by a clause here."),
        B.buildSentence("ibt4-w-b6", "subject-verb-agreement", "Are the appointment times ready?", "", "", ["is", "are", "now", "of times", "ready", "The list"], ["The list", "of times", "is", "ready", "now"], "The subject is the singular noun list, so the verb is is, not are."),
        B.buildSentence("ibt4-w-b7", "word-form", "Was the nurse's explanation useful?", "", "", ["explanation", "clearly", "gave", "She", "a clear"], ["She", "gave", "a clear", "explanation"], "Clear is the adjective that describes the noun explanation."),
        B.buildSentence("ibt4-w-b8", "articles", "Who checked your form?", "", "", ["the form", "A", "checked", "experienced nurse", "An"], ["An", "experienced nurse", "checked", "the form"], "Experienced starts with a vowel sound, so the article is an, not a."),
        B.buildSentence("ibt4-w-b9", "reduced-clauses", "Which notice should I read?", "", "", ["posted this morning", "posting this morning", "the notice", "Read"], ["Read", "the notice", "posted this morning"], "Posted this morning is a reduced clause meaning that was posted. Posting does not fit."),
        B.buildSentence("ibt4-w-b10", "prepositions", "When is the next flu clinic?", "It is", "", ["at", "in", "nine", "Wednesday", "on"], ["on", "Wednesday", "at", "nine"], "Use on with a day and at with a clock time. In does not mark Wednesday.")
      ],
      email: {
        id: "ibt4-w-email",
        to: "health@campus.edu",
        subject: "Missed vaccination appointment",
        scenario: "You missed a required vaccination appointment at the campus health service because you had a fever. Write an email to the health service. In your email, do the following.",
        bullets: [
          "Explain why you missed the appointment.",
          "Ask whether you can reschedule this week.",
          "Request advice about attending class while you have a fever."
        ],
        model: "Dear Health Service,\n\nI missed my vaccination appointment on Tuesday because I woke up with a fever and did not feel safe coming to campus. I am sorry for the short notice. My temperature is still above normal, and I have been resting in my dorm room.\n\nCould I reschedule for any opening later this week? I can come on Thursday or Friday after 1 p.m. I also need advice about class. Should I stay home while the fever continues, or may I attend if I wear a mask? I share a room, and I do not want to expose other students. Please tell me which symptoms mean I should remain at home.\n\nThank you for your help.\n\nSincerely,\nAlex Morgan"
      },
      discussion: {
        id: "ibt4-w-disc",
        course: "Introduction to Public Health",
        professor: "Dr. Patel",
        prompt: "Some universities require every first-year student to attend a wellness workshop. Others leave health education optional. Should the workshop be required? Explain your view.",
        students: [
          { name: "Maya", text: "It should be required. Many students do not know where the clinic is until they are already sick, and a short workshop would fix that." },
          { name: "Luis", text: "It should stay optional. Students who feel fine will ignore the talk, so a requirement only creates empty attendance." }
        ],
        model: "I think a first-year wellness workshop should be required, but it should be short and practical. Maya is right that many students never learn where the clinic is until a crisis. A required session can show them how to book a visit, how to reach the after-hours nurse, and what to do in a dorm when someone has a high fever. Luis worries that healthy students will ignore the talk and that the rule will create empty attendance. That risk is real if the hour is only a lecture. It is smaller if each student must do a simple task, such as saving the clinic number or finding one service they might actually use. The goal is not to force everyone to enjoy a speech. The goal is to make sure no student has to search for help during an emergency. One required hour is a fair trade for that security."
      }
    },
    speaking: {
      repeat: {
        scenario: "You are checking in at the campus health clinic. Listen to the receptionist and repeat each sentence.",
        voice: "W",
        sentences: [
          { id: "ibt4-s-rp1", text: "Please sign in at this desk." },
          { id: "ibt4-s-rp2", text: "Bring your student card to the front counter." },
          { id: "ibt4-s-rp3", text: "The nurse will call your name when a room opens." },
          { id: "ibt4-s-rp4", text: "If you start to feel dizzy, sit down and call a nurse." },
          { id: "ibt4-s-rp5", text: "Flu shots are free today for every enrolled student who brings an identification card." },
          { id: "ibt4-s-rp6", text: "Please remain seated in the waiting area until your full name is called over the speaker." },
          { id: "ibt4-s-rp7", text: "After the visit, take the printed instructions home and call the clinic right away if any new symptom appears tonight." }
        ]
      },
      interview: {
        scenario: "A campus health researcher is interviewing students about daily habits. Answer each question in your own words.",
        voice: "W",
        questions: [
          { id: "ibt4-s-iv1", text: "What do you usually do when you start to feel sick during the school term?", model: "When I start to feel sick during the term, I slow down before I go to a clinic. I drink water, eat something plain, and try to sleep earlier. If I still have a fever the next morning, I email my professor and book the campus health service. I started doing that after I once sat through two classes and then felt much worse. I also tell my roommate, because we share a small room. Most colds pass with rest. If my breathing gets worse, I stop guessing and see a nurse." },
          { id: "ibt4-s-iv2", text: "Tell me about a time you visited a clinic or a doctor.", model: "Last winter I went to the campus clinic because a cough would not go away. I checked in with my student card, waited about twenty minutes, and then talked with a nurse. She asked who else in my dorm was sick and how high my fever had been. I was nervous, but the visit felt calm. She said it was likely a virus, told me to rest, and said to return if I was not better in three days. I did get better. I remember that she explained what to watch for." },
          { id: "ibt4-s-iv3", text: "Do you think universities should offer free health checkups? Why or why not?", model: "Yes, I think universities should offer free health checkups. Many students are away from home and do not have a doctor in the new city. If the visit is free, people ask about a problem earlier, before they miss a week of class. A checkup is also useful when you feel fine, because you can ask about sleep, stress, or vaccines. The clinic needs enough nurses so these visits do not create a huge line. If booking is easy, students will actually use the service." },
          { id: "ibt4-s-iv4", text: "Some students say they are too busy to sleep eight hours. What is your opinion?", model: "I do not think being busy is a good reason to skip sleep. A short night makes the next day slower, so the work often takes longer anyway. I once studied until two in the morning, and I could not follow the lecture that afternoon. Eight hours is not possible every night, especially for a student with a job. Even so, I would protect a regular time for sleep and cut something else first, such as a long video. Being tired should be a warning, not a plan." }
        ]
      }
    }
  });
})();

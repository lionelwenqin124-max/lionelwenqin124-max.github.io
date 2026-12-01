(function () {
  var B = globalThis.TOEFL_BUILD;
  globalThis.TOEFL.ibt.push({
    id: "ibt-2",
    name: "iBT Practice Test 2",
    blurb: "Campus environmental policy, from recycling and bikes to energy use, plus a plain-language passage on pidgins and creoles.",
    reading: {
      router: [
        B.ctw(
          "ibt2-r-ctw",
          "The sustainability office has posted new rules for trash and recycling in the residence halls.",
          "Hall residents must rinse empty bottles before placing them inside the labeled bins outside each laundry room during evening hours this month."
        ),
        B.daily("ibt2-r-d1", "email", "North Hall energy check", {
          kicker: "Email",
          heading: "Room checks next Wednesday",
          rows: [
            ["From", "Sustainability Office"],
            ["To", "North Hall residents"],
            ["Date", "Friday, March 6"],
            ["Subject", "Room checks next Wednesday"]
          ],
          body: "Staff will visit North Hall on Wednesday between 1:00 p.m. and 4:00 p.m. to look at radiators, windows, and power strips. You do not need to be present, but please clear the space under each window. If a radiator is cold while the heat is on, leave a note on the door. The visit is free, and an open window will not lead to a fine. Questions can go to green@campus.edu."
        }, [
          ["ibt2-r-d1q1", "reading-main-idea", "What is the purpose of the email?", [
            "To fine residents who leave a window open",
            "To announce a free energy check and how to prepare",
            "To advertise new power strips for sale in the hall",
            "To cancel heat in North Hall after Wednesday"
          ], 1, "The email tells residents when staff will check rooms and what to clear before that visit."],
          ["ibt2-r-d1q2", "reading-detail", "What should residents do before the visit?", [
            "Stay in the room from one until four.",
            "Pay a fee if a window has been open.",
            "Clear the space under each window.",
            "Replace every radiator that feels cold."
          ], 2, "The email asks residents to clear the space under each window, and it says they do not need to be present."]
        ]),
        B.daily("ibt2-r-d2", "notice", "Dining hall sorting rules", {
          kicker: "Notice",
          heading: "New bins at the tray return",
          rows: [
            ["Posted by", "Campus Dining"],
            ["Starts", "Monday, March 9"]
          ],
          body: "Food scraps and plain paper napkins go in the green compost bin. Plastic lids, chip bags, and drink pouches go in the gray trash bin. Bottles and cans still go in the blue recycling bin, but only if they are empty. A paper cup with a plastic lid should be separated: the cup may be composted, and the lid is trash. Staff will stand by the bins this week to answer questions."
        }, [
          ["ibt2-r-d2q1", "reading-detail", "Where should a plastic lid go?", [
            "In the green compost bin",
            "In the gray trash bin",
            "In the blue recycling bin with bottles",
            "Back on the tray for the dish room"
          ], 1, "The notice lists plastic lids with chip bags and drink pouches in the gray trash bin."],
          ["ibt2-r-d2q2", "reading-inference", "What can be inferred about a chip bag?", [
            "It can be composted if the chips are gone.",
            "It belongs with bottles in the blue bin.",
            "It should not be placed in the compost or recycling.",
            "Staff will recycle it if you ask at the bins."
          ], 2, "Chip bags are named with items that go in the gray trash, not with compost or empty bottles."],
          ["ibt2-r-d2q3", "reading-vocab", "The word 'scraps' in the notice is closest in meaning to", [
            "menus",
            "leftover bits",
            "receipts",
            "trays"
          ], 1, "Food scraps are the leftover bits of food that go into the compost bin."]
        ]),
        B.academic("ibt2-r-ac", "Pidgins and Creoles", [
          "When people who do not share a language must trade or work together, they sometimes build a simple shared code. Linguists call that code a pidgin. It is nobody's first language. Its word list is small, and many of the words come from a language that already has power in the market or the workplace. Speakers depend on context, and they may not discuss home life with the same ease as prices, tools, or schedules.",
          "A creole is a different kind of language. Children can learn it at home as a mother tongue, and it can express ordinary topics, not only work. One common account says a creole grows when a pidgin becomes the main language of a new community. Children who hear that pidgin do not merely copy its limits. They expand it. They settle on a more regular word order, add ways to mark time, and create words for family life.",
          "A creole is not broken English, French, or another language, even when many of its words come from one of those sources. It has patterns of its own. A speaker of the source language cannot predict those patterns just by knowing the source. Calling a creole a pidgin is a common mistake, because a pidgin has no native-speaker community and a creole does."
        ], [
          ["ibt2-r-acq1", "reading-main-idea", "What is the main idea of the passage?", [
            "A pidgin and a creole are two names for the same broken language.",
            "A pidgin is a limited contact code, while a creole is a full language with native speakers.",
            "Children should avoid pidgins because those codes have no grammar at all.",
            "Market languages always become the first language of the next generation."
          ], 1, "The passage contrasts a limited pidgin that nobody learns first with a creole that children can learn as a full language."],
          ["ibt2-r-acq2", "reading-detail", "According to the passage, where do many pidgin words come from?", [
            "From a family language that children invent at home",
            "From a language that already has power at work or in the market",
            "From endings that mark time and number",
            "From a grammar the source language can fully predict"
          ], 1, "The first paragraph says many words come from a language that already has power in the market or the workplace."],
          ["ibt2-r-acq3", "reading-vocab", "The word 'predict' in the passage is closest in meaning to", [
            "forget",
            "borrow",
            "know in advance",
            "translate word by word"
          ], 2, "If speakers cannot predict the patterns, they cannot know those patterns in advance from the source language alone."],
          ["ibt2-r-acq4", "reading-inference", "What can be inferred about someone who knows only the source language?", [
            "That person can already speak the creole without further learning.",
            "Knowing the source language is not enough to know the creole's patterns.",
            "That person must have learned the creole as a mother tongue.",
            "The source language has no words in common with the creole."
          ], 1, "The passage says a speaker of the source language cannot predict the creole's patterns just by knowing the source."],
          ["ibt2-r-acq5", "reading-reference", "The word 'They' in the sentence 'They expand it' refers to", [
            "limits of the pidgin",
            "ordinary topics",
            "children who hear that pidgin",
            "ways to mark time"
          ], 2, "The sentence before it says children who hear the pidgin do not merely copy its limits, so 'They' continues to refer to those children."]
        ])
      ],
      lower: [
        B.ctw(
          "ibt2-l-ctw",
          "Bicycle parking near the science building will change next week.",
          "Campus riders must leave locked bicycles inside marked racks behind the science building rather than outdoor railings during class hours this spring."
        ),
        B.daily("ibt2-l-d1", "ad", "Spring bike-share membership", {
          kicker: "Ad",
          heading: "Campus wheels for April",
          rows: [
            ["Price", "Fifteen dollars for the whole month"],
            ["Includes", "Unlimited rides of up to forty-five minutes"],
            ["Pickup", "Any green dock on the campus map"],
            ["Late return", "One dollar for each extra thirty minutes"]
          ],
          body: "Membership is open to students with a campus card. Helmets are free at the student center while supplies last. Bikes must be locked to a green dock, not to a railing. The offer ends on April 30."
        }, [
          ["ibt2-l-d1q1", "reading-main-idea", "What is the ad mainly offering?", [
            "A monthly campus bike-share membership",
            "A job locking bikes at the student center",
            "A free helmet for every visitor to campus",
            "A map of railings where bikes may be left"
          ], 0, "The heading, price, and ride rules all describe a one-month membership in the campus bike share."],
          ["ibt2-l-d1q2", "reading-detail", "What happens if a ride runs past forty-five minutes?", [
            "The membership is canceled for April.",
            "The rider pays one dollar for each extra thirty minutes.",
            "The bike must be returned to the student center only.",
            "The helmet fee is added to the campus card."
          ], 1, "The late-return row says the charge is one dollar for each extra thirty minutes."]
        ]),
        B.daily("ibt2-l-d2", "menu", "Tuesday lunch and the bins", {
          kicker: "Menu",
          heading: "Tuesday lunch specials",
          rows: [
            ["Lentil stew", "Compost the paper cup. Put the spoon on the dish belt."],
            ["Chicken rice bowl", "Return the glass lid to the window."],
            ["Packed sandwich", "The wrapper is trash, not compost."]
          ],
          body: "Hot-line plates are reusable. Carry them back to the window when you finish. Paper napkins may be composted if they have no plastic coating. Ask the cashier if you are unsure which bin to use."
        }, [
          ["ibt2-l-d2q1", "reading-detail", "Which item's wrapper should go in the trash?", [
            "The lentil stew cup",
            "The glass lid from the rice bowl",
            "The packed sandwich wrapper",
            "The reusable hot-line plate"
          ], 2, "The sandwich row says the wrapper is trash, not compost."],
          ["ibt2-l-d2q2", "reading-inference", "What should a student do with a hot-line plate after lunch?", [
            "Compost it with the paper napkins",
            "Leave it on the table for the cashier",
            "Wrap it and take it out of the hall",
            "Return it to the window"
          ], 3, "The note says hot-line plates are reusable and should be carried back to the window."],
          ["ibt2-l-d2q3", "reading-vocab", "The word 'reusable' in the menu note is closest in meaning to", [
            "able to be used again",
            "too dirty to wash",
            "made only of paper",
            "included in the sandwich price"
          ], 0, "A reusable plate is one that can be used again, which is why it goes back to the window instead of into a bin."]
        ])
      ],
      upper: [
        B.ctw(
          "ibt2-u-ctw",
          "Languages sometimes arise when groups without a shared tongue must work together for years.",
          "Such workers often construct a limited contact system whose vocabulary derives mostly from whichever language dominates local markets and rarely covers everyday family life."
        ),
        B.academic("ibt2-u-ac", "How a Contact Language Grows", [
          "A pidgin can remain a limited tool for years. Adults use it for trade and then return to the languages they already know. The code may stay small, because nobody needs it for childhood, jokes, or grief. Growth becomes more likely when people must use the contact system every day and when children hear it more than any other language. Linguists call that shift nativization, which simply means that the language gains native speakers.",
          "Nativization is not the only route to a fuller system. Adults who work together for a long time can also make word order more stable and can add words for life outside the market. Children seem especially ready to fill gaps. If the pidgin rarely shows when an event happened, children may regularize a time marker and repeat it in case after case. The community can then adopt the pattern.",
          "Scholars still debate how large a role children play, and the records differ from place to place. A reader does not need that debate in order to use the labels. A language with native speakers, stable patterns, and words for ordinary life is a creole, whatever mix of adult habit and child learning produced it. That mix is not a ranking of talent. It is a record of what the community needed to say."
        ], [
          ["ibt2-u-acq1", "reading-main-idea", "What is the main idea of the passage?", [
            "Only children can change a pidgin, so adult workers leave no mark on it.",
            "A contact language becomes a creole through use, and that growth is not a ranking of talent.",
            "Nativization means a pidgin must stay small and avoid native speakers.",
            "Scholars agree that every pidgin becomes a creole in the same way."
          ], 1, "The passage explains routes by which a limited code can grow and ends by defining a creole without treating that growth as a measure of ability."],
          ["ibt2-u-acq2", "reading-detail", "What does the passage say nativization means?", [
            "Adults agree never to add words for home life.",
            "A time marker is borrowed from a market language.",
            "The language gains native speakers.",
            "Scholars stop debating the role of children."
          ], 2, "The first paragraph defines nativization in plain words: the language gains native speakers."],
          ["ibt2-u-acq3", "reading-vocab", "The word 'stable' in the passage is closest in meaning to", [
            "secret",
            "steady",
            "borrowed",
            "short"
          ], 1, "Word order that is more stable is more steady, rather than shifting from speaker to speaker."],
          ["ibt2-u-acq4", "reading-reference", "The word 'It' in the sentence 'It is a record of what the community needed to say' refers to", [
            "that mix of adult habit and child learning",
            "a ranking of talent",
            "a single place in the records",
            "the debate among scholars"
          ], 0, "The previous sentence says that mix is not a ranking of talent, and 'It' continues the same subject."],
          ["ibt2-u-acq5", "reading-inference", "What can be inferred about a pidgin used only for trade?", [
            "Children are required to learn it before adults may use it.",
            "It already has native speakers in every market.",
            "It may remain limited if people do not need it for the rest of life.",
            "It must be called a creole as soon as adults use it daily."
          ], 2, "The opening says the code may stay small when nobody needs it for childhood, jokes, or grief, because adults return to languages they already know."]
        ])
      ]
    },
    listening: {
      router: B.choose([
        ["ibt2-r-ch1", "listening-purpose", "W", "Where should I put empty bottles?", [
          "Rinse them first if you can.",
          "The blue bin is beside the laundry room.",
          "I bought a bottle of water at lunch.",
          "Bottles are cheaper at the campus store."
        ], 1, "She asks for a place, and only the blue bin beside the laundry room gives one."],
        ["ibt2-r-ch2", "listening-inference", "M", "The bike racks behind the lab are completely full.", [
          "Then I will lock mine at the student center instead.",
          "The lab door is locked after six.",
          "I rode to class twice last week.",
          "Full meals are served until two."
        ], 0, "If those racks are full, choosing another legal place to lock the bike follows."],
        ["ibt2-r-ch3", "listening-idiom", "W", "Let's get the ball rolling on the lights-out plan.", [
          "The gym ball is stored in the closet.",
          "Lights were replaced in the east stairwell.",
          "I will email the floor a reminder tonight.",
          "The plan is printed on green paper."
        ], 2, "'Get the ball rolling' means start the work, so sending the reminder is the matching reply."],
        ["ibt2-r-ch4", "listening-purpose", "M", "Could you show me how to reserve a shared bike?", [
          "Open the campus app and scan the code on the lock.",
          "I reserved a study room yesterday.",
          "Shared kitchens close at ten.",
          "The bike path is icy this morning."
        ], 0, "He asks for the reservation steps, and the app and lock code are those steps."],
        ["ibt2-r-ch5", "listening-inference", "W", "This lid is plastic, so it does not belong in the paper bin.", [
          "Then I will drop the lid in the trash.",
          "Paper bins are emptied every hour.",
          "I prefer a plastic lid on my cup.",
          "The paper was due on Monday."
        ], 0, "If the plastic lid is in the wrong bin, moving it to the trash is the sensible next step."],
        ["ibt2-r-ch6", "listening-idiom", "M", "The cup ban is still up in the air.", [
          "So the dining hall has not made a decision yet.",
          "Hang the cups from the rack to dry.",
          "Air conditioning starts in May.",
          "I already bought a reusable cup."
        ], 0, "'Up in the air' means undecided, so the reply about no decision yet fits."],
        ["ibt2-r-ch7", "listening-purpose", "W2", "Do you know when the e-waste table closes?", [
          "Old phones can be recycled there.",
          "I closed my laptop before class.",
          "The table is in front of the library.",
          "It stays open until four."
        ], 3, "The question asks for a closing time, and only 'until four' answers it."],
        ["ibt2-r-ch8", "listening-inference", "M2", "I would have biked, but both station docks were empty.", [
          "Docks are painted green so riders can see them.",
          "The shuttle is still running if you need a ride.",
          "I emptied my water bottle at the station.",
          "Empty classrooms are unlocked after five."
        ], 1, "He could not get a bike, so offering another way to travel responds to the problem."]
      ]).concat([
        B.dialog("ibt2-r-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "The recycling bin on my floor disappeared last week. People are dropping bottles in the trash."],
          ["M", "That bin was removed because it cracked. A replacement is scheduled for Friday."],
          ["W", "Can we get something sooner? The trash is already overflowing."],
          ["M", "I can leave a spare blue bin in the laundry room today. It is smaller, but it will take bottles and cans."],
          ["W", "That helps. Should we rinse them? The old sign is gone."],
          ["M", "Yes. Empty and rinse them, and do not bag the bottles. Bags jam the sorting machine."],
          ["W", "I will post that on the floor group chat."]
        ], [
          ["ibt2-r-cv1q1", "listening-gist", "What problem is the woman reporting?", [
            "A cracked recycling bin has left her floor without one.",
            "The sorting machine rejected a bag of paper.",
            "The laundry room is closed until Friday.",
            "Residents were fined for rinsing bottles."
          ], 0, "She says the floor bin disappeared, and the man explains that it cracked and will be replaced Friday."],
          ["ibt2-r-cv1q2", "listening-detail", "What does the man say about bottles?", [
            "They must be bagged before they go in the spare bin.",
            "They should be empty and rinsed, and not bagged.",
            "They will not be collected until the old sign returns.",
            "They belong in the trash until Friday."
          ], 1, "He tells her to empty and rinse bottles and not to bag them, because bags jam the machine."]
        ]),
        B.dialog("ibt2-r-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "Hi, this bike will not shift, and the front tire looks soft. I picked it up at the science dock."],
          ["W", "I can check it out of service. Your membership will not be charged for a mechanical problem."],
          ["M", "I still need to get to North Hall before two. Is another bike free?"],
          ["W", "Dock three has one. Scan it within ten minutes, or the hold expires."],
          ["M", "What if that tire is soft too?"],
          ["W", "Use the red button on the lock and choose a different dock in the app. A reported fault does not count as a late return."],
          ["M", "Good. I will walk over now."]
        ], [
          ["ibt2-r-cv2q1", "listening-purpose", "Why does the man talk to the clerk?", [
            "To report a faulty shared bike and find another ride",
            "To cancel his membership before two o'clock",
            "To pay a late fee from the science dock",
            "To apply for a job repairing tires"
          ], 0, "He describes a bike that will not shift and has a soft tire, then asks for another bike."],
          ["ibt2-r-cv2q2", "listening-detail", "How long will the hold on the replacement bike last?", [
            "Until two o'clock",
            "Until the red button is repaired",
            "Ten minutes",
            "Until North Hall closes"
          ], 2, "The clerk says to scan the bike at dock three within ten minutes, or the hold expires."]
        ]),
        B.dialog("ibt2-r-an1", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["M", "Before the lab, please note the new bins in the hallway. Food scraps and plain paper go in the green compost bin. Gloves, plastic pipettes, and chip bags go in the gray trash. Do not put lab glass in either bin. Glass still goes in the labeled box by the stockroom. If you are unsure, ask me rather than guessing. The trial runs through this month, and facilities will weigh the bags on Friday."]
        ], [
          ["ibt2-r-an1q1", "listening-purpose", "Why does the speaker make the announcement?", [
            "To explain how to use the new hallway bins",
            "To cancel Friday's lab because the bins are full",
            "To assign a paper about weighing compost",
            "To move lab glass into the green bin"
          ], 0, "He tells the class which items go in the new compost and trash bins and where glass still goes."],
          ["ibt2-r-an1q2", "listening-detail", "Where should lab glass go?", [
            "In the green compost bin",
            "In the gray trash with the gloves",
            "In the labeled box by the stockroom",
            "In a bag that facilities will weigh on Friday"
          ], 2, "He says not to put lab glass in either new bin and to use the labeled box by the stockroom."]
        ]),
        B.dialog("ibt2-r-an2", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["W", "Facilities asked instructors to pass this along. Tomorrow from noon to one, the campus will try a lights-out hour in classrooms and offices. When you leave, switch off the projector and the room lights. Hall lights and exit signs will stay on. If you are writing an exam in this room, I will keep these lights on and note the exception. The goal is to see how much power a single careful hour can save."]
        ], [
          ["ibt2-r-an2q1", "listening-gist", "What is the announcement mainly about?", [
            "A one-hour lights-out trial tomorrow",
            "A new exam scheduled from noon to one",
            "A plan to remove hall lights and exit signs",
            "A request to replace the classroom projector"
          ], 0, "The speaker describes a lights-out hour and what students should switch off when they leave."],
          ["ibt2-r-an2q2", "listening-detail", "What will stay on during the trial?", [
            "Every classroom projector",
            "Hall lights and exit signs",
            "Office lamps on the third floor only",
            "The lights in every exam room automatically"
          ], 1, "She says hall lights and exit signs will stay on, while projectors and room lights should be switched off."]
        ]),
        B.dialog("ibt2-r-tk1", "talk", [
          ["N", "Listen to a talk on a podcast about pidgins and creoles."],
          ["W", "Picture a port where workers unload ships. They do not share a first language, so over time they build a rough code for cargo, prices, and warnings. That code is a pidgin. It borrows many words from whichever language runs the port, and it leaves out a lot. People use it at the dock and then go home to another language. Now picture a child who grows up in a neighborhood where that dock code has become the language of the house. The child does not keep the code small. She adds steady ways to say yesterday and tomorrow, and she has words for cooking, cousins, and jokes. Linguists call her language a creole. The difference is not that the child is clever and the workers are not. The workers never needed the dock code for a whole life. The child does. So a short word list can mean a narrow job, not a narrow mind. And a creole is not broken port language. It is a full language with its own habits."]
        ], [
          ["ibt2-r-tk1q1", "listening-gist", "What is the talk mainly about?", [
            "Why port workers should teach children to unload ships",
            "How a limited work code differs from a child's full language",
            "How to memorize cargo words in a port language",
            "Why jokes cannot be translated into a creole"
          ], 1, "The speaker contrasts a dock pidgin used for work with a creole a child learns for all of home life."],
          ["ibt2-r-tk1q2", "listening-detail", "Where do the workers use the pidgin?", [
            "Only inside the child's house",
            "At the dock, and then they switch at home",
            "In a school that teaches yesterday and tomorrow",
            "In every joke they tell their cousins"
          ], 1, "The speaker says people use the code at the dock and then go home to another language."],
          ["ibt2-r-tk1q3", "listening-detail", "What does the child add that the dock code lacked?", [
            "A new set of ship warnings",
            "Steady ways to talk about time and home life",
            "Words borrowed only for prices",
            "A rule against telling jokes"
          ], 2, "The child adds steady ways to say yesterday and tomorrow and words for cooking, cousins, and jokes."],
          ["ibt2-r-tk1q4", "listening-inference", "What does the speaker imply about a pidgin's small vocabulary?", [
            "It proves that the workers cannot learn a full language.",
            "It shows that the code was built for a narrow job.",
            "It means the port language has no borrowed words.",
            "It shows that children should avoid the dock."
          ], 1, "The speaker says a short word list can mean a narrow job, not a narrow mind, because the workers did not need the code for a whole life."]
        ])
      ]),
      lower: B.choose([
        ["ibt2-l-ch1", "listening-purpose", "M", "How do I join the reusable-container program?", [
          "Fill out the green form at any dining desk.",
          "Containers are washed every night.",
          "I joined a club last semester.",
          "The program started with two hundred cups."
        ], 0, "He asks how to join, and the green form at a dining desk is the only instruction."],
        ["ibt2-l-ch2", "listening-idiom", "W", "We are cutting it close if we want to return the bikes before the fine.", [
          "Then we should dock them in the next few minutes.",
          "The fine print is on the back of the card.",
          "I cut the old lock off yesterday.",
          "Close the dock gate when you leave."
        ], 0, "'Cutting it close' means there is little time left, so docking soon matches."],
        ["ibt2-l-ch3", "listening-inference", "M", "The energy check is tomorrow, and my desk is still blocking the window.", [
          "Windows are checked only in the summer.",
          "You should move the desk tonight.",
          "I bought that desk at the campus sale.",
          "The check was canceled last month."
        ], 1, "A desk blocking the window will interfere with tomorrow's check, so moving it tonight follows."],
        ["ibt2-l-ch4", "listening-purpose", "W2", "Which bin is for a greasy pizza box?", [
          "Grease keeps it out of paper recycling, so use the trash.",
          "Pizza is served until nine on Fridays.",
          "The box office is next to the dining hall.",
          "I ordered a pizza after lab."
        ], 0, "She asks which bin, and the reply names the trash because grease keeps the box out of recycling."],
        ["ibt2-l-ch5", "listening-idiom", "M2", "A good rule of thumb is to rinse a bottle before you recycle it.", [
          "So I should empty and wash it quickly first.",
          "The thumb drive is in the lab drawer.",
          "Rules are posted on the blue bin.",
          "I never use my thumb to open a bottle."
        ], 0, "A rule of thumb is a practical guideline, so rinsing first is the matching action."],
        ["ibt2-l-ch6", "listening-inference", "W", "Our hall lost power, and the fridge has been off since noon.", [
          "The power company is on Main Street.",
          "Then we should move the milk before it spoils.",
          "I turned the fridge light off to save energy.",
          "Noon classes were shortened last week."
        ], 1, "Food in a fridge that has been off since noon may spoil, so moving the milk is a reasonable response."],
        ["ibt2-l-ch7", "listening-purpose", "M", "Could you tell me where the soap-refill station is?", [
          "Bring your own bottle and they fill it for free.",
          "It is just inside the campus market, by the produce.",
          "Soap is not allowed in the science labs.",
          "I refilled my bottle yesterday morning."
        ], 1, "He asks for a location, and only the campus market by the produce answers that."]
      ]).concat([
        B.dialog("ibt2-l-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "I think I sorted my tray wrong. The worker pulled my napkin out of the compost."],
          ["M", "Was there a plastic stripe on it? Those napkins look like paper, but the coating cannot be composted."],
          ["W", "Maybe. It came with the sandwich. Where should the sandwich wrapper go?"],
          ["M", "Wrapper in the gray trash, plain napkin in the green bin, and the plate back to the window."],
          ["W", "I put the plate in the bin too. Is that a fine?"],
          ["M", "Not for a first mistake. Fish the plate out if you can do it safely, or tell the person at the dish window. They would rather wash it than lose it."],
          ["W", "I will go back and tell them. Thanks."]
        ], [
          ["ibt2-l-cv1q1", "listening-gist", "What are the speakers talking about?", [
            "How to sort a lunch tray correctly",
            "Why the sandwich station closed early",
            "How much a lost plate will cost",
            "Where to buy coated napkins"
          ], 0, "The woman is unsure about a napkin, a wrapper, and a plate, and the man tells her which place each one belongs."],
          ["ibt2-l-cv1q2", "listening-detail", "What does the man say about a first mistake with a plate?", [
            "It causes an automatic fine.",
            "It means the napkin must be thrown away.",
            "It is not fined, and the plate should be recovered if possible.",
            "It requires a new sandwich wrapper."
          ], 2, "He says a first mistake is not a fine and tells her to recover the plate safely or report it at the dish window."]
        ]),
        B.dialog("ibt2-l-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "Did you see the note about the energy check on Wednesday? They want the window area clear."],
          ["W", "My plants are on the sill. I have class from one to three, so I cannot move them then."],
          ["M", "The email says we do not have to be there. I can slide the plants onto the desk before I leave."],
          ["W", "Please do. The radiator under that window has been cold all week. Should we mention it?"],
          ["M", "Yes. I will leave a note on the door, which is what they asked. I will not open the window just to test it."],
          ["W", "Good. I do not want a cold room to look like we left it open."]
        ], [
          ["ibt2-l-cv2q1", "listening-purpose", "Why does the man bring up the energy check?", [
            "To plan how they will clear the window before Wednesday",
            "To ask the woman to skip her class from one to three",
            "To complain that the email threatened a fine",
            "To borrow the plants on her windowsill"
          ], 0, "He mentions the request to clear the window, and they arrange to move the plants and report the cold radiator."],
          ["ibt2-l-cv2q2", "listening-inference", "What are the speakers worried a cold radiator might suggest?", [
            "That the plants need more sunlight",
            "That someone left the window open",
            "That Wednesday's class will be canceled",
            "That the door note will hide the plants"
          ], 1, "The woman says she does not want a cold room to look as if they left the window open, and the man will not open it as a test."]
        ]),
        B.dialog("ibt2-l-an1", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["M", "Student government asked me to mention the e-waste table. It will be outside the library on Thursday from ten to four. You may drop off old phones, cables, and small chargers. Do not bring large appliances or anything with a cracked battery. Items left in the hall bins will not be accepted as e-waste. If you still need the files on a phone, copy them first, because the table cannot return a device."]
        ], [
          ["ibt2-l-an1q1", "listening-purpose", "What is the speaker asking the class to notice?", [
            "A chance to drop off small electronics on Thursday",
            "A new rule against cables in the library",
            "A repair service that returns every phone the same day",
            "A ban on large appliances in residence halls"
          ], 0, "He announces the Thursday e-waste table and what small devices students may bring."],
          ["ibt2-l-an1q2", "listening-detail", "What should students do before dropping off a phone?", [
            "Crack the battery so it cannot be reused",
            "Leave it in a residence-hall bin instead",
            "Copy any files they still need",
            "Bring the original appliance box"
          ], 2, "He says to copy files first because the table cannot return a device."]
        ]),
        B.dialog("ibt2-l-an2", "announcement", [
          ["N", "Listen to an announcement in a classroom."],
          ["W", "A quick facilities note. The bike racks behind the science building will be closed on Monday morning while new docks are bolted down. Park at the student-center racks that day, not against the railings. Bikes left on the old racks may be moved, and the office will email the owner if the campus card is registered. The new docks should be open by noon. Helmets will not be part of this work."]
        ], [
          ["ibt2-l-an2q1", "listening-gist", "What is the announcement about?", [
            "A Monday closure of the science-building bike racks",
            "A noon class that requires a helmet",
            "A fine for registering a campus card",
            "A plan to remove the student-center racks"
          ], 0, "She says those racks will be closed Monday morning for new docks and tells riders where to park instead."],
          ["ibt2-l-an2q2", "listening-detail", "When should the new docks be open?", [
            "Before Monday morning",
            "By noon",
            "Only after the owner is emailed",
            "When helmets are installed"
          ], 1, "She says the new docks should be open by noon."]
        ])
      ]),
      upper: B.choose([
        ["ibt2-u-ch1", "listening-inference", "W", "They posted a sorting fine, but the bin sign was missing all week.", [
          "Then the fine may be worth appealing.",
          "Sorting signs are usually printed in green.",
          "I paid a parking fine last Tuesday.",
          "The week-old trash was collected on Friday."
        ], 0, "A fine for a rule that was not posted is a reason to consider an appeal."],
        ["ibt2-u-ch2", "listening-idiom", "M", "The bin order was rejected, so we are back to square one.", [
          "The square tables were moved to room one.",
          "We need to start the request again from the beginning.",
          "I rejected the old bottles yesterday.",
          "One bin is enough for the whole floor."
        ], 1, "'Back to square one' means starting over, so the request has to begin again."],
        ["ibt2-u-ch3", "listening-purpose", "W2", "Does a borrowed reusable cup still count for the discount?", [
          "Borrowing a laptop is a separate desk.",
          "Yes, if the cashier can see that it is reusable.",
          "The discount ended during the fall term.",
          "Cups are counted at the end of the month."
        ], 1, "She asks whether a borrowed cup qualifies, and the reply says yes when the cashier can see that it is reusable."]
      ]).concat([
        B.dialog("ibt2-u-cv1", "conversation", [
          ["N", "Listen to a conversation."],
          ["M", "I got a fifteen-dollar sorting fine, but our floor bin had no sign for the whole week I was cited."],
          ["W", "The system logs the fine from the bag sticker, not from a photo of the sign. When was the sticker dated?"],
          ["M", "April second. I took a photo of the bare bin that morning, before I threw anything away."],
          ["W", "That photo is useful if the time stamp is on. File an appeal within ten days, and upload the picture rather than only describing it."],
          ["M", "Will the fine stay on my card while they decide?"],
          ["W", "Yes, but it is frozen, so it will not block registration. If the appeal wins, the charge disappears."]
        ], [
          ["ibt2-u-cv1q1", "listening-gist", "What is the man's problem?", [
            "His campus card will not open the bin room.",
            "He was fined for sorting even though the sign was missing.",
            "He lost a photo that was due on April second.",
            "His registration was canceled because of a bag sticker."
          ], 1, "He received a sorting fine and explains that the bin had no sign during the week he was cited."],
          ["ibt2-u-cv1q2", "listening-detail", "What does the woman tell him to upload?", [
            "A copy of his course registration",
            "The bag sticker from April second",
            "The photo of the bin without a sign",
            "A receipt for the fifteen-dollar payment"
          ], 2, "She tells him to upload the picture of the bare bin rather than only describing it."]
        ]),
        B.dialog("ibt2-u-cv2", "conversation", [
          ["N", "Listen to a conversation."],
          ["W", "The sample freezer is humming and feels warm. I do not want the blame if the samples thaw."],
          ["M", "Did you check the temperature log? We should write it at the start of every session."],
          ["W", "The last line is from Monday, and today is Thursday. The midweek checks are blank."],
          ["M", "Tell the lab manager now, not after the weekend. A warm freezer can ruin a shelf."],
          ["W", "If I report it, will it look like I skipped the log?"],
          ["M", "Note that the earlier lines are blank, and do not invent temperatures you did not take."],
          ["W", "I will email her before we leave and move our tray to the backup freezer."]
        ], [
          ["ibt2-u-cv2q1", "listening-purpose", "Why is the woman worried about reporting the freezer?", [
            "She fears the blank log will look like her mistake.",
            "She wants the manager to cancel Thursday's session.",
            "She has already invented the missing temperatures.",
            "She hopes the backup freezer will stay unused."
          ], 0, "She asks whether reporting the problem will make it look as if she skipped the log."],
          ["ibt2-u-cv2q2", "listening-inference", "What does the man imply about the blank lines?", [
            "They should be filled with estimated temperatures.",
            "They are a reason to delay the email until Monday.",
            "They should be reported honestly rather than covered up.",
            "They prove that the backup freezer is also warm."
          ], 2, "He tells her to note that the earlier lines are blank and not to invent temperatures she did not take."]
        ]),
        B.dialog("ibt2-u-tk1", "talk", [
          ["N", "Listen to a talk on a podcast about why a creole is not broken English."],
          ["M", "Students sometimes hear a creole and say it is English done wrong, because they recognize some words. That reaction misses the grammar. Suppose a creole puts the time word before the verb in a regular way, every time, for every speaker. An English speaker who copies English word order will not produce that sentence. The creole speaker is following a rule, just not the English rule. Calling the result broken assumes that English is the target. For the creole community, English is not the target. The home language is. Word-for-word translation is a poor test for the same reason. It keeps the familiar words and throws away the pattern that makes those words into a sentence. Linguists treat that pattern as data, not as a mistake. You do not need a technical theory to see the point. A language can share vocabulary with English and still have its own habits. Those habits are learned by children, used in arguments and stories, and stable enough to correct a visitor who breaks them."]
        ], [
          ["ibt2-u-tk1q1", "listening-gist", "What is the speaker's main point?", [
            "Creoles should replace their vocabulary with English words.",
            "Shared words do not make a creole a broken form of English.",
            "Time words are optional in every creole sentence.",
            "Visitors should correct creole speakers during stories."
          ], 1, "The speaker argues that a regular creole pattern is its own rule, not a failed attempt at English."],
          ["ibt2-u-tk1q2", "listening-detail", "In the speaker's example, where does the creole put the time word?", [
            "After the object, and only in questions",
            "Before the verb, regularly",
            "Wherever English would put it",
            "Only in stories told to visitors"
          ], 1, "He says the creole puts the time word before the verb in a regular way for every speaker."],
          ["ibt2-u-tk1q3", "listening-detail", "Why does the speaker say word-for-word translation is a poor test?", [
            "It removes the familiar words and keeps only slang.",
            "It keeps the words but loses the sentence pattern.",
            "It requires a technical theory before anyone can try it.",
            "It works only when children are the translators."
          ], 1, "He says word-for-word translation keeps the familiar words and throws away the pattern that makes them a sentence."],
          ["ibt2-u-tk1q4", "listening-inference", "What does the speaker suggest about a visitor who breaks a creole rule?", [
            "The community has no way to notice the error.",
            "The error shows that the creole has no stable habits.",
            "Speakers of the creole can recognize and correct the break.",
            "The visitor should switch to word-for-word English."
          ], 2, "He says the habits are stable enough that a visitor who breaks them can be corrected."]
        ]),
        B.dialog("ibt2-u-tk2", "talk", [
          ["N", "Listen to a talk on a podcast about how a work language can grow."],
          ["W", "A contact language does not always stay at the size of its first job. Imagine a group of adults who share only a market code. For a decade they use it to bargain and to give short warnings. Then families settle near the market, and children hear that code for more hours than they hear any one home language. The adults begin to need words for rent, illness, and school, not only for prices. Over time the code becomes more regular, because people correct one another when a sentence is hard to follow. Children push that process. Where the adults leave time unclear, the children may pick one small marker and use it the same way every time. Adults who want to be understood start using the marker too. Linguists sometimes call the appearance of native speakers nativization. The word sounds technical, but the idea is ordinary. The language now has people who learned it first. Not every market code takes this path. If workers keep a rich home language and never raise children in the contact code, the code can remain a narrow tool. Growth, when it happens, records a community that needed to say more."]
        ], [
          ["ibt2-u-tk2q1", "listening-gist", "What is the talk mainly about?", [
            "Why market prices should be written in one official language",
            "How a narrow contact code can grow when a community needs more from it",
            "How linguists prevent children from changing adult grammar",
            "Why rent and illness cannot be discussed in a creole"
          ], 1, "The speaker describes a market code gaining words, regularity, and native speakers when families begin to live in it."],
          ["ibt2-u-tk2q2", "listening-detail", "What new topics do the adults need words for after families settle?", [
            "Ship cargo and dock warnings only",
            "Rent, illness, and school",
            "A technical name for every marker",
            "Prices in a second market across town"
          ], 1, "The speaker says the adults begin to need words for rent, illness, and school, not only for prices."],
          ["ibt2-u-tk2q3", "listening-detail", "What does the speaker say nativization means here?", [
            "The code is forbidden at the market.",
            "Adults refuse to use a child's marker.",
            "The language has people who learned it first.",
            "Workers keep a rich home language and stop using the code."
          ], 2, "She defines the technical-sounding word as the ordinary fact that the language now has people who learned it first."],
          ["ibt2-u-tk2q4", "listening-inference", "When would the contact code be likely to stay narrow?", [
            "When children hear it more than any home language",
            "When adults adopt the children's time marker",
            "When workers keep another full language and do not raise children in the code",
            "When the community needs words for school and illness"
          ], 2, "The speaker says the code can remain a narrow tool if workers keep a rich home language and never raise children in the contact code."]
        ])
      ])
    },
    writing: {
      sentences: [
        B.buildSentence("ibt2-bs1", "verb-tense", "Did the office already collect the old bins?", "They", "yesterday afternoon", ["from the lobby", "collecting them", "collected them"], ["collected them", "from the lobby"], "The collection already happened, so the past form 'collected' is required. 'Collecting' cannot be the main verb after 'They.'"),
        B.buildSentence("ibt2-bs2", "inversion", "Has the campus ever tried a cup ban before?", "Never", "during the fall term", ["tried a full ban", "the campus has", "has the campus"], ["has the campus", "tried a full ban"], "A sentence that starts with 'Never' places the auxiliary 'has' before the subject 'the campus.'"),
        B.buildSentence("ibt2-bs3", "parallelism", "What will the new plan do?", "It will", "", ["and lowering costs", "save water,", "reduce waste,", "and lower costs"], ["reduce waste,", "save water,", "and lower costs"], "The three results are base verbs. 'Lowering' does not match 'reduce' and 'save.'"),
        B.buildSentence("ibt2-bs4", "prepositions", "Where do the bottles go?", "Put them", "", ["beside the sink", "into to the blue bin", "into the blue bin"], ["into the blue bin", "beside the sink"], "'Into' is the preposition for placing bottles in the bin. 'Into to' doubles the preposition."),
        B.buildSentence("ibt2-bs5", "conjunctions", "Can I bring a bike into the building?", "You can park outside", "", ["after dark", "but you cannot to bring it inside", "but you cannot bring it inside"], ["but you cannot bring it inside", "after dark"], "'But' contrasts parking outside with the indoor limit. The extra 'to' after 'cannot' is not grammatical."),
        B.buildSentence("ibt2-bs6", "subject-verb-agreement", "Are the recycling rules posted?", "The set of rules", "by every bin", ["in large type", "are printed", "is printed"], ["is printed", "in large type"], "The subject is the singular noun 'set,' so the verb is 'is printed,' not 'are printed.'"),
        B.buildSentence("ibt2-bs7", "word-form", "Why did they change the bins?", "They gave", "", ["for the change", "an environment reason", "an environmental reason"], ["an environmental reason", "for the change"], "The noun 'reason' needs the adjective 'environmental,' not the noun 'environment.'"),
        B.buildSentence("ibt2-bs8", "articles", "Do I need to sign anything?", "", "at the green office", ["an energy form", "energy form", "I submitted"], ["I submitted", "an energy form"], "The singular countable noun 'form' needs an article. 'Energy form' leaves it out."),
        B.buildSentence("ibt2-bs9", "reduced-clauses", "Which bikes may be removed?", "Bikes", "may be removed", ["after midnight", "parking outside the marked racks", "parked outside the marked racks"], ["parked outside the marked racks", "after midnight"], "The past participle 'parked' modifies 'bikes.' The -ing form 'parking' would make the bikes the ones doing the parking."),
        B.buildSentence("ibt2-bs10", "prepositions", "Where is the compost pail?", "It is", "", ["near the door", "under to the counter", "under the counter"], ["under the counter", "near the door"], "'Under' locates the pail, and 'under to' is not a real preposition combination.")
      ],
      email: {
        id: "ibt2-email",
        to: "green@campus.edu",
        subject: "Missing recycling bin on the third floor",
        scenario: "The only recycling bin on your residence-hall floor was removed last week. Write an email to the sustainability office.",
        bullets: [
          "Describe what is missing and where.",
          "Explain what residents are doing now.",
          "Request a replacement or a temporary bin."
        ],
        model: "Dear Sustainability Office,\n\nI live on the third floor of West Hall. Our only recycling bin, which stood beside the laundry room, was removed last Tuesday. There is now no place on the floor for bottles and cans.\n\nResidents have started putting those items in the trash bin. By evening the trash overflows, and recyclable bottles are buried under other waste. A few of us have been carrying bags downstairs, but that is easy to forget on a class day.\n\nCould you return a standard bin by Friday, or leave a temporary bin in the laundry room until the replacement arrives? I can meet a staff member after 3 p.m. Thank you for your help.\n\nSincerely,\nPriya Shah"
      },
      discussion: {
        id: "ibt2-disc",
        course: "Environmental Studies",
        professor: "Dr. Naomi Patel",
        prompt: "The dining hall may ban single-use cups and require reusable ones. Some students support the ban. Others say it will be inconvenient and that many cups will be left at home. Should the campus ban single-use cups? Why?",
        students: [
          { name: "Lina Ortiz", text: "A ban is worth the inconvenience. Single-use cups fill the trash every lunch, and most are used for about ten minutes. If each student received one reusable cup with a campus card, the hall could stop buying stacks of plastic. People will forget cups at first, but a dish rack by the door would fix that." },
          { name: "Chris Dalton", text: "A ban will mostly annoy students who are late for class. I already carry a laptop, and I will not carry a wet cup all afternoon. People will buy drinks off campus instead, so the trash moves rather than disappears. A discount for bringing a reusable cup is better than a rule that punishes anyone who forgets." }
        ],
        model: "I support a ban, but only if the campus makes the reusable cup easy to live with. Lina is right that a cup used for ten minutes is a poor use of plastic, and a rack by the door would keep forgotten cups from becoming a reason to quit. I would add a free loaner cup at the register, because Chris's point about a wet cup and a rushed afternoon is real. Last term I left my bottle in the library twice and bought a disposable drink rather than walk back. A loaner would have stopped those purchases. A discount alone still leaves the default cup in the trash. A ban with loaners changes the default and still gives a forgetful student a way through the lunch line."
      }
    },
    speaking: {
      repeat: {
        scenario: "You are on a tour of the campus environmental lab. Listen to the guide and repeat each sentence.",
        voice: "M",
        sentences: [
          { id: "ibt2-rp1", text: "Welcome to the campus monitoring lab." },
          { id: "ibt2-rp2", text: "Please leave all wet coats by the door." },
          { id: "ibt2-rp3", text: "These small sensors record temperature and light every fifteen minutes." },
          { id: "ibt2-rp4", text: "Do not touch the open water samples stored in the gray refrigerator." },
          { id: "ibt2-rp5", text: "The chart on the wall shows energy use in the residence halls this month." },
          { id: "ibt2-rp6", text: "If an alarm sounds, stop what you are doing and follow the guide to the exit." },
          { id: "ibt2-rp7", text: "After the tour, you may ask brief questions about the campus sensors, but please stay behind the yellow floor line." }
        ]
      },
      interview: {
        scenario: "A researcher is interviewing you about city parks. Answer each question from your own experience.",
        voice: "M",
        questions: [
          {
            id: "ibt2-iv1",
            text: "How often do you visit a park, and what do you usually do there?",
            model: "I go about twice a week, usually to the park between my apartment and campus. If I have forty minutes, I walk the loop and listen to a lecture recording. On weekends I stay longer and sit at a table to review notes, because the light is better than in my room. I do not play a sport there. The main thing is a break from indoor noise. Even a short walk makes the next study block easier to start."
          },
          {
            id: "ibt2-iv2",
            text: "Describe a park you like and what makes it pleasant.",
            model: "The park I like best is Riverside, about fifteen minutes from campus. It has a wide path that is separate from the bike lane, so walkers are not dodging wheels. There are benches under trees and a water fountain that actually works. I like that I can hear the river without a road beside it. The playground is off to one side, so it is lively but not in the middle of the walking loop. That layout is what makes it easy to stay."
          },
          {
            id: "ibt2-iv3",
            text: "Do you think cities should spend more money on parks? Why or why not?",
            model: "Yes, I think they should, especially on ordinary neighborhood parks rather than only one famous downtown garden. A park is free to enter, which matters for students and families who cannot pay for a gym. Trees also cool a street, and a safe path gives people a place to move without buying equipment. I would spend the money on lights, working fountains, and repairs before I spent it on a statue. If the basic park feels safe after dusk, more people will actually use it."
          },
          {
            id: "ibt2-iv4",
            text: "What is one change that would make parks more useful for students?",
            model: "I would add a few covered tables with outlets or USB charging, set back from the playground so the noise is lower. Students already take readings outside when the weather is good, but a sudden shower sends everyone home. A simple roof and enough light for an evening hour would turn that into a reliable study spot. I would not turn the park into a library. Keep the tables limited, and leave the open grass alone. One useful corner is enough."
          }
        ]
      }
    }
  });
})();

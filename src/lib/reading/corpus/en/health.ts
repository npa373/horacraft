import type { ElementId, PlanetId, ThaksaPlanet } from "@/lib/astrology";

export const HEALTH_ELEMENT: Record<
  ElementId,
  { weak: string; signals: string[]; care: string[] }
> = {
  fire: {
    weak: "Fire types overflow with energy and often use more than their body's quota without noticing. Take special care of built-up heat, circulation, digestion, and sleep disturbed by thoughts that will not switch off.",
    signals: ["Feeling overheated, headaches, or flushing easily", "A burning stomach when meals are irregular", "More irritable than usual", "Trouble falling asleep even when the body is tired"],
    care: ["Drink enough water and cut down on spicy food, fried food and alcohol in busy periods", "Exercise with rest intervals, alternating hard and easy", "Stop work at least an hour before bed", "Check blood pressure and cholesterol as advised for your age"],
  },
  earth: {
    weak: "Earth types are durable and tend to push on until the body has to send a strong signal before they stop. Take care of muscles, bones and joints, metabolism, and bowel habits.",
    signals: ["Long-lasting pain in the back, neck or shoulders", "Slow weight gain you do not notice", "Constipation or an uncomfortable stomach", "Feeling heavy and unwilling to move"],
    care: ["Get up and stretch every hour when sitting for long periods", "Eat more vegetables and fibre, and less starch in the evening", "Walk briskly or do light weights at least three days a week", "Check blood sugar and bone density as advised for your age"],
  },
  air: {
    weak: "Air types use the mind and nerves harder than the rest of the body. Take care of sleep, breathing, stress-related tension, and gas in the stomach.",
    signals: ["Circling thoughts that keep sleep shallow", "A racing heart or shallow breathing when anxious", "Bloating, tightness or frequent burping", "Cold hands and feet, or tight temples"],
    care: ["Eat at regular times and favour warm food", "Practise slow breathing, in for 4 and out for 6, five minutes a day", "Limit coffee after 2 p.m.", "Choose yoga, tai chi or walking to bring your attention back to the body"],
  },
  water: {
    weak: "Water types take emotions into the body easily, so physical and mental health always move together. Take care of the lymphatic and immune systems, water retention, the airways, and emotions that build up.",
    signals: ["Catching colds or getting allergies when the weather changes", "Swelling, heaviness or unexplained tiredness", "Craving sweets when emotionally drained", "Feeling low or wanting to be alone for longer than usual"],
    care: ["Get gentle morning sun and exercise until you sweat", "Cut down on salt and sugar, and have warm food with herbs such as ginger", "Have a person or a notebook to let your feelings out to each week", "Sleep at regular times, even on days off"],
  },
};

export const HEALTH_SIGN: readonly { zone: string; stress: string }[] = [
  { zone: "the head, face and eyes", stress: "Your stress usually goes to the head first. When a headache or tired eyes begin, it is time to rest, not time to speed up." },
  { zone: "the throat, tonsils and thyroid", stress: "Unspoken words tend to get stuck in the throat. Saying what you think politely really does help the body relax." },
  { zone: "the shoulders, arms, hands and lungs", stress: "Screen work and thinking about many things at once are the triggers. Mind your posture and take deep breaths from time to time." },
  { zone: "the chest and stomach", stress: "Worry about people close to you reaches your stomach. Eating slowly somewhere calm helps more than repeated antacids." },
  { zone: "the heart, upper back and circulation", stress: "You tend to carry expectations on your back. Make time for something fun that you do not have to be good at, so your heart can rest." },
  { zone: "the intestines and digestion", stress: "Being hard on yourself shows up in the gut. Make meals and bowel habits part of a routine." },
  { zone: "the waist, kidneys and lower back", stress: "When life loses balance, the body warns you at the lower back. Drink enough water and avoid sitting in one position for long." },
  { zone: "the excretory and reproductive systems", stress: "Stress stored deep and long is the thing to watch. Have the check-ups suited to your age without embarrassment." },
  { zone: "the hips, thighs and liver", stress: "Moderation is the heart of it, in eating, drinking and taking on work. Stretching the hips after long sitting helps a lot." },
  { zone: "the knees, bones, teeth and skin", stress: "You endure so much that you forget the body has limits. Protect your knees and see the dentist regularly." },
  { zone: "the calves, ankles and circulation in the limbs", stress: "Alertness that never winds down tires the nerves. Take regular breaks from news and screens." },
  { zone: "the feet, lymphatic system and immunity", stress: "Taking on too many of other people's emotions lowers your defences. Good sleep is your main medicine." },
];

export const PLANET_IN_HEALTH: Record<PlanetId, string> = {
  1: "The Sun points to the heart, eyesight and overwork.",
  2: "The Moon points to changeable moods, the stomach, and fluid balance in the body.",
  3: "Mars points to small accidents, sharp objects, inflammation, and impatience on the road.",
  4: "Mercury points to the nervous system, anxiety and sleep.",
  5: "Jupiter helps make heavy matters light, but points to weight and the liver when enjoyment goes too far.",
  6: "Venus points to sweets, the kidneys and hormonal balance.",
  7: "Saturn points to bones, joints, teeth, and long-term conditions that need ongoing care.",
  8: "Rahu points to stimulants, allergies and symptoms that are hard to trace. Get a proper check instead of guessing.",
  9: "Ketu points to mental fatigue and symptoms that come and go. Meditation helps.",
  0: "Uranus points to the nervous system and sudden tension. Rest at regular times.",
};

export const DAY_STRESS: Record<ThaksaPlanet, string> = {
  1: "You tend to hide tiredness under the image of someone who can always cope. Give one person close to you the right to tell you to stop.",
  2: "Your mood rises and falls with sleep and atmosphere. Sleep enough and half of the problem shrinks by itself.",
  3: "Your stress needs to leave through the muscles. Moving until you sweat works faster than trying to stay calm.",
  4: "You stress by thinking things over again and again. Write the worries down, then mark which ones you can act on today.",
  5: "You carry the expectation of being everyone's support. Letting yourself receive help sometimes is part of looking after your health.",
  6: "You comfort yourself with good food and shopping. Try adding other ways, such as music, a massage, or a walk somewhere beautiful.",
  7: "You hold stress quietly and for a long time. Booking health checks and time with friends for the year ahead helps you stop putting them off.",
  8: "You live at full stretch, at work and at rest. The body needs consistent sleep more than sleep to catch up.",
};

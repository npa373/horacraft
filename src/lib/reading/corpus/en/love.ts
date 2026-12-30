import type { Dignity, ElementId, PlanetId } from "@/lib/astrology";

export const PARTNER_SIGN: readonly { pattern: string; partner: string; caution: string }[] = [
  {
    pattern:
      "Your loves tend to begin quickly and clearly. You compromise well, so you are drawn to someone bold enough to decide when you hesitate. The relationship is lively and needs room for each of you to be yourselves.",
    partner: "someone direct, energetic, ready to protect you, and unwilling to let a problem run overnight",
    caution: "Your partner may be more hot-headed than you. Do not stay silent to keep the mood pleasant; setting a boundary calmly the first time prevents a much bigger argument later.",
  },
  {
    pattern:
      "You love deeply and seriously, so you need a relationship steady enough to relax into. When you meet someone consistent, the walls you built come down by themselves. Your love ripens with time.",
    partner: "someone steady, calm and tasteful who shows love by being there on ordinary days",
    caution: "You can both be silently stubborn for a long time. Agree that whoever is ready first opens the conversation, and watch for too much possessiveness.",
  },
  {
    pattern:
      "Your love grows through conversation. You want someone who is both a lover and a friend to talk to. A relationship where you can still laugh together and always have something new to tell will last.",
    partner: "someone clever, cheerful and adaptable who never makes you feel your freedom is limited",
    caution: "Important matters may get buried under jokes. Have one serious talk a month, and do not read meaning into short messages instead of asking directly.",
  },
  {
    pattern:
      "You look strong and in control on the outside, but in love you need somewhere to rest. You match well with someone who makes a house a home. Your bond forms gradually and roots deeply.",
    partner: "someone warm and attentive who remembers small details and puts family first",
    caution: "Your partner may be more sensitive than they show. Purely logical words can sound cold, so try asking \"How do you feel?\" before offering a fix.",
  },
  {
    pattern:
      "You love freedom, yet are drawn to someone with their own light who shows love openly. The relationship fulfils you when you are proud of each other and there is room for both people's dreams.",
    partner: "someone confident, generous and honest who is ready to stand beside you in front of others",
    caution: "Pride is the sore spot. Avoid criticising each other in front of people, and give praise more often than you think is needed.",
  },
  {
    pattern:
      "You love without conditions, so you suit someone who helps bring order to life and cares for you in concrete ways. Your partner's love can be seen in small things repeated every day.",
    partner: "someone careful, responsible and dependable who helps turn your dreams into a workable plan",
    caution: "Your partner's advice may sound like criticism. Tell each other clearly whether you want help or just someone to listen, and share the housework fairly.",
  },
  {
    pattern:
      "You are good at making the first move, while love teaches you to wait and listen. You are drawn to someone gentle and well-mannered. A good relationship smooths your temper without costing you yourself.",
    partner: "someone polite, reasonable and fair who makes you want to be a better person",
    caution: "Your partner may say \"anything is fine\" when it is not. Invite them to say what they want before you decide for them, and do not rush answers on big matters.",
  },
  {
    pattern:
      "You want stability, but love tends to take you somewhere more intense. When you love, you mean it and do not let go easily. The relationship has the power to change both of your lives.",
    partner: "someone serious, loyal and perceptive who is brave enough to face hard things with you",
    caution: "Jealousy and silence are the two things to watch. Agree on openness from the start, and never use secrets as punishment.",
  },
  {
    pattern:
      "Your view of love changes with age, and you often meet important people through study, travel or friends from other circles. Love that opens up your world is the kind that keeps you.",
    partner: "someone optimistic and curious, with their own principles, who loves going out and living life with you",
    caution: "Always putting off talk of the future makes the other person unsure. Discuss shared goals at least once a year, and keep your word on small things.",
  },
  {
    pattern:
      "You love gently and need someone steady enough to lean on. Your love may begin with respect or working together, and grows more secure over time.",
    partner: "someone responsible, mature and good at planning who keeps promises",
    caution: "Your partner may not show feelings easily and may give a lot of time to work. Ask for what you want in practical terms, such as having dinner together three days a week.",
  },
  {
    pattern:
      "You love with your whole heart and want to matter, yet often meet people who are free-spirited and think unlike anyone else. Your lesson is a love that can be close without possessing.",
    partner: "someone with ideas of their own who respects equality and can be a good friend before a lover",
    caution: "Your partner needing space does not mean they do not love you. Agree clearly on time together and time apart, and you will feel hurt far less often.",
  },
  {
    pattern:
      "You lead with reason in almost everything, but love tends to arrive as a feeling you cannot explain. You are drawn to gentle people who let you relax your standards and smile at imperfection.",
    partner: "someone kind, imaginative and good at listening who helps you put your worries down",
    caution: "Beware the rescuer role that leaves you carrying everything alone. Look at consistent actions more than promises, and separate pity from love.",
  },
];

export const PARTNER_LORD_IN_HOUSE: readonly string[] = [
  "Your partner often makes the first approach or has a direct influence on who you are. You will be very close, so each of you should keep a little space of your own.",
  "Love is connected with money and security, and your partner helps build your position. Talking openly about finances will make the love last.",
  "You often meet through friends, siblings, work or online. It starts with easy conversation, and steady communication keeps you together.",
  "Your partner feels like family. You may meet through someone at home, or find yourselves thinking about building a home together quite soon.",
  "Love is bright and romantic, often beginning with a shared interest. Doing fun things together helps keep the first feelings alive.",
  "The relationship is tested by burdens, duties or timing. You may meet at work. Love grows strong when you are both on the same side and treat problems as a shared task.",
  "The ruler of your partnership house is at home, a good position for married life. You tend to find someone of quality with their own principles. Keep respecting each other and you will be together a long time.",
  "Love brings change to your life. There may be distance, secrets or a past that needs understanding. Trust takes time to build, but once you are through it the bond is very deep.",
  "Your partner often comes from another place or culture, or you meet through study and belief. They help raise your thinking and lead you to something better.",
  "Your partner is linked to your work or has a prominent career. Love grows together with success; just do not let work into every conversation.",
  "You often meet the right person through friends, and your partner tends to bring luck or opportunity. Love that begins as friendship is the kind that suits you best.",
  "Love may begin quietly, at a distance, or include a time of sacrifice. Choose a relationship that can be open and does not ask you to wait indefinitely.",
];

export const PARTNER_LORD_DIGNITY: Record<Dignity, string> = {
  uch: "The ruler of your partnership house is exalted. You may find a partner of standing, or one who lifts your life higher.",
  kaset: "The ruler of your partnership house is in its own sign. Your partner has their own foundation, which gives the relationship a stable structure.",
  pra: "The ruler of your partnership house is in detriment. You and your partner may have grown up very differently, a difference that becomes charming when you are both willing to learn.",
  nich: "The ruler of your partnership house is in its fall. Take enough time to know each other, and do not lower your own worth to keep someone.",
  none: "",
};

export const PLANET_IN_PARTNER: Record<PlanetId, string> = {
  1: "The Sun brings a partner with dignity and confidence. You are both leaders, so be clear about who decides what.",
  2: "The Moon brings a gentle, attentive partner. Moods in the relationship rise and fall easily, and consistency is what helps.",
  3: "Mars brings passionate, fast-moving love, quick to argue and quick to make up. Agree to take a break before talking when tempers rise.",
  4: "Mercury brings a partner who is fun to talk to, bright and perhaps younger-looking. The relationship lives on conversation that never stops.",
  5: "Jupiter brings a principled, mature partner and protects married life. When there is trouble, someone usually helps you make peace.",
  6: "Venus brings charm and sweetness to love. Your partner has good taste, and people are always drawn to you, so be clear about boundaries.",
  7: "Saturn brings love that comes late but is serious, or an age difference. Patience and responsibility make it last.",
  8: "Rahu brings strongly magnetic love with surprises. Get to know each other deeply before committing, and check the facts calmly.",
  9: "Ketu makes it feel as if you have met before. The bond of the heart is strong, but do not let belief replace real conversation.",
  0: "Uranus brings love unlike anyone else's, quick to start and quick to change. The relationship needs freedom and novelty to survive.",
};

export const VENUS_ELEMENT: Record<ElementId, string> = {
  fire: "You show love through clear actions and enthusiastic energy. You enjoy surprises, and want to know the other person is excited to have you.",
  earth: "You show love through consistency, care and useful things. You feel loved when the other person does what they said they would.",
  air: "You show love through conversation, messages during the day, and listening to ideas. You feel loved when the other person wants to know what you think.",
  water: "You show love by sensing feelings before anyone speaks. You feel loved when the other person stays beside you without hurrying you to stop being sad.",
};

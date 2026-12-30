import type { BaziElement, BaziStrength, GodGroup } from "@/lib/astrology";

interface DayMasterText {
  image: string;
  epithet: string;
  definition: string;
  essence: string;
  growth: string;
  strengths: string[];
  cautions: string[];
}

export const DAY_MASTER: readonly DayMasterText[] = [
  {
    image: "a tall tree",
    epithet: "The Upright Tree",
    definition: "Always growing upwards, with principles of their own, and able to shelter the people around them",
    essence:
      "A Yang Wood day master is like a tall tree. You have a clear direction and grow gradually without stopping. You do what you promise, so people trust you to be the mainstay. But that uprightness can make you break rather than bend over things you did not need to win.",
    growth:
      "The trees that stand longest have deep roots and branches that still move with the wind. Practise changing your method without changing your principles, and you will go further with less effort.",
    strengths: ["Principled and dependable", "Looks to long-term goals", "Protects their own people"],
    cautions: ["Too rigid to negotiate with", "Carries others' burdens until worn out"],
  },
  {
    image: "a climbing plant or a flower",
    epithet: "The Vine That Always Finds a Way",
    definition: "Soft outside and strong inside, adaptable, and reaching the goal through subtlety",
    essence:
      "A Yin Wood day master is like a vine or a flower. You look gentle but are tougher than people think. When you meet a wall, you go around it instead of into it. You read people well and know whom to lean on and when. Watch for being so considerate that others never learn what you really want.",
    growth:
      "Choose well what you climb on: people, work and place. When the base is right, your flexibility becomes a force that grows very fast.",
    strengths: ["Adapts quickly and endures", "Gets along with many kinds of people", "Has taste and an eye for detail"],
    cautions: ["Hides their own needs out of politeness", "Hesitates when asked to take sides"],
  },
  {
    image: "the sun",
    epithet: "The Sun That Shines on Everyone",
    definition: "Open and warm, magnetic, and able to brighten any atmosphere",
    essence:
      "A Yang Fire day master is like the sun. You express yourself directly, are generous, and energise others without trying. You are often the first person noticed in a room. When you believe in something you give it everything, but light that shines everywhere at once can drain you without your noticing.",
    growth:
      "The sun always sets. Make rest part of the work and choose fewer things to shine on. The results will be much clearer.",
    strengths: ["Sincere and open", "Inspiring", "Brave in starting and expressing"],
    cautions: ["Impatient, speaks before thinking", "Spreads energy until it runs out"],
  },
  {
    image: "a candle flame",
    epithet: "The Candle That Lights What Matters",
    definition: "Sensitive and observant, gives warmth where it is needed, and can light a spark in others",
    essence:
      "A Yin Fire day master is like a candle or a lamp. You do not shine everywhere, but on the spot others overlook. You think deeply, feel quickly and care for people through small details. Your mood sways easily with the atmosphere, so choose people and places that keep you calm.",
    growth:
      "A candle needs shelter from the wind. Create a space and routine that protect your focus, and good ideas will keep going until they become finished work.",
    strengths: ["Understands how people feel", "Observant and thoughtful", "Devoted to what they love"],
    cautions: ["Sensitive to small remarks", "Thoughts circle at night"],
  },
  {
    image: "a mountain",
    epithet: "The Mountain Others Lean On",
    definition: "Steady and calm, true to their word, and a base others can stand on",
    essence:
      "A Yang Earth day master is like a mountain or an earthen wall. You are stable, not swept up by trends, and can take a lot of pressure. People come to you when everything else is shaking. This stillness is precious, but it can make you move more slowly than opportunity, or seem not to feel when you do.",
    growth:
      "A mountain with a path has visitors who come up to see the view. Let others know your thinking along the way, and set a date to review what it is time to move.",
    strengths: ["Stable and true to their word", "Handles pressure well", "Honest with those close to them"],
    cautions: ["Slow to change even when knowing they should", "Hides feelings until others cannot reach them"],
  },
  {
    image: "garden soil",
    epithet: "The Garden Soil That Makes Things Grow",
    definition: "Kind and patient, good at nurturing people and work until they flourish",
    essence:
      "A Yin Earth day master is like garden soil. You can take in a lot, turn hard things into something useful, and help those around you grow. You are excellent behind the scenes and see what each person lacks. The drawback is taking in so much of others that no room is left for your own.",
    growth:
      "Good soil needs time to rest. Decide what you will not take on, and plant at least one plot with your own dream.",
    strengths: ["Patient and attentive", "Good at developing people and work", "Practical"],
    cautions: ["Takes on too much emotional weight", "Worries ahead about many things"],
  },
  {
    image: "tempered steel",
    epithet: "The Steel That Has Been Through Fire",
    definition: "Decisive and fair, quick to act, and stronger the harder the task",
    essence:
      "A Yang Metal day master is like steel or a sword. You decide fast, speak directly and dislike ambiguity. Friends know you will be on their side in trouble. Challenge sharpens you, but a blade without a sheath can cut those close to you without meaning to.",
    growth:
      "Steel becomes a tool by passing through fire and hammering. Accept criticism from people you respect, and pause before saying something important. Your force will become leadership.",
    strengths: ["Decisive and gets things done", "Loyal to their people", "Endures hardship"],
    cautions: ["Speaks harshly without meaning to", "Sees things too much in black and white"],
  },
  {
    image: "a piece of jewellery",
    epithet: "The Gem That Polishes Itself",
    definition: "High standards, good taste and a sharp mind, valuing quality above quantity",
    essence:
      "A Yin Metal day master is like jewellery or a fine blade. You see differences others miss, love refined work and look after your image well. You want recognition but will not ask for it, so you sometimes feel quietly hurt when no one sees your effort.",
    growth:
      "A gem is beautiful in the light, not in its box. Show your work when it is good enough instead of waiting for perfect, and tell those close to you plainly what kind of encouragement you want.",
    strengths: ["Meticulous with good taste", "Sharp and precise", "Keeps their own standards"],
    cautions: ["Too hard on themselves", "Keeps hurt feelings private"],
  },
  {
    image: "the sea or a great river",
    epithet: "The River That Never Stops",
    definition: "Broad-minded and quick, freedom-loving, and able to move forward on any terrain",
    essence:
      "A Yang Water day master is like the sea or a great river. You think fast, see the whole picture and mix easily with different groups. Narrow limits bore you, and exploring something new gives you great energy. The thing to watch is that water without banks spreads everywhere and arrives nowhere.",
    growth:
      "Make banks for yourself with deadlines, a thinking partner, and two or three measurable goals. Your energy can then carry a whole team a long way.",
    strengths: ["Sees the big picture", "Adapts and solves problems fast", "Dares to go out for something new"],
    cautions: ["Starts many things without finishing", "Escapes when forced"],
  },
  {
    image: "rain and mist",
    epithet: "The Rain That Sinks In Quietly",
    definition: "Quiet but deep-thinking, with good instincts and a gentle influence on others",
    essence:
      "A Yin Water day master is like rain, mist or dew. You sense what is not said, learn by absorbing, and change things around you gradually without raising your voice. Your inner world is very wide, but others may not know unless you tell them.",
    growth:
      "Steady rain is worth more than a single storm. Keep small things going, and share your thoughts with someone you trust before they turn into worry.",
    strengths: ["Good instincts", "Learns deeply and widely", "Gentle but resilient"],
    cautions: ["Thinks so much that nothing begins", "Absorbs other people's moods"],
  },
];

export const STRENGTH_TEXT: Record<BaziStrength, { name: string; nature: string; money: string }> = {
  strong: {
    name: "Strong day master",
    nature:
      "The elements in your chart support you strongly, so energy and confidence are your capital. What the chart needs is an outlet: producing work, taking on challenging responsibilities, and letting others share in decisions.",
    money:
      "A strong day master can hold a lot of wealth. You have the strength to run a growing job or business. The caution is being so confident that you put in a large sum at once. Divide it into rounds and set a stopping point first.",
  },
  balanced: {
    name: "Balanced day master",
    nature:
      "The elements that support you and those that use your strength are close to equal, so you switch roles well, as leader or as helper. What matters is keeping the pace, neither rushing nor resting too long.",
    money:
      "A balanced day master suits steady growth. One main income and one side income usually fit your energy. When you add another, reduce something you already have.",
  },
  weak: {
    name: "Gentle day master",
    nature:
      "The elements around you use more of your energy than they refill. This does not make it a bad chart. It means you go furthest with knowledge, a teacher, a team or good friends behind you, and when you rest before running out.",
    money:
      "A gentle day master earns well when not carrying everything alone. A trustworthy partner, a clear system or a stable organisation helps a lot. Avoid borrowing to grow fast, and do work that uses expertise more than sheer effort.",
  },
};

export const GROUP_NAMES: Record<GodGroup, string> = {
  companion: "Peers and rivals",
  output: "Output and expression",
  wealth: "Wealth",
  officer: "Position and discipline",
  resource: "Knowledge and support",
};

export const DOMINANT_GROUP: Record<GodGroup, string> = {
  companion:
    "Your chart has a lot of your own element. Friends, siblings and people your age play a big part in your life. You are self-reliant and loyal to your circle, but keep money and friendship clearly separate.",
  output:
    "Your chart stands out for expression, creativity and skill. You are happy when making, telling and building. Mind your words with elders or people in authority, because your directness may be seen as a challenge.",
  wealth:
    "Your chart stands out for wealth and management. You see the value in things and reach tangible results quickly. Beware of chasing opportunities until your body and relationships are left behind.",
  officer:
    "Your chart stands out for responsibility, rules and position. People often give you important work, and you do well within a framework. Watch for pressing yourself with other people's expectations.",
  resource:
    "Your chart stands out for learning and being supported. You think before acting and often meet good teachers or elders. Beware of preparing so long that you never begin.",
};

export const YEAR_ANIMAL: readonly string[] = [
  "People born in the year of the Rat are quick-witted, see openings before others, are good at saving little by little, and socialise easily. Watch for worry that comes from thinking too far ahead.",
  "People born in the year of the Ox are patient and serious, finish what they start, and are the family's support. Welcome new methods sometimes, since not everything needs that much effort.",
  "People born in the year of the Tiger are brave, love freedom and stand up for those who are weaker. Practise hearing someone out before leaping in to fix things.",
  "People born in the year of the Rabbit are gentle and well-mannered, have good timing, and avoid clashes wisely. Dare to state your own needs more clearly.",
  "People born in the year of the Dragon have vision and confidence and attract big opportunities. Watch for high expectations of those close to you, and give time to small details.",
  "People born in the year of the Snake think deeply, stay cool and read situations precisely. Share your thoughts with someone you trust so that you are not taken to be hiding something.",
  "People born in the year of the Horse are enthusiastic, love to travel and energise others. Plan rest in advance, because you often notice you are tired too late.",
  "People born in the year of the Goat are kind and artistic, and value peace among people. Watch for taking on other people's emotions as your own.",
  "People born in the year of the Monkey are clever, quick, good at solving problems on the spot, and humorous. Choose to do less but go deeper, and your ability will show more clearly.",
  "People born in the year of the Rooster are punctual, careful and proud of their work. Relax your standards a little with those close to you, as they may be trying in their own way.",
  "People born in the year of the Dog are honest and fair and protect those they love. Watch for being suspicious in advance, and give new people a chance to prove themselves.",
  "People born in the year of the Pig are generous, sincere and happy with simple things. Set limits on money and favours so that your kindness does not come back to tire you.",
];

interface ElementText {

  finance: string;
  love: string;

  zone: string;
  care: string;

  boost: string;
}

export const CHINESE_ELEMENT: Record<BaziElement, ElementText> = {
  wood: {
    finance:
      "Wealth for a Wood day master is Earth. Your money grows from what is tangible and takes time, such as land, physical goods, a customer base and accumulated expertise.",
    love: "You love by wanting to grow together. You give support more than sweet words, and lose heart if the other person stands still.",
    zone: "the liver, gallbladder, eyes and tendons",
    care: "Stretch every day, rest your eyes from screens, and get to bed before 11 p.m. as often as you can",
    boost: "Wood: plants at home, green, the east, reading, learning, and walks in a garden",
  },
  fire: {
    finance:
      "Wealth for a Fire day master is Metal. Your money comes from turning raw material into value, such as sales, presenting, technology, finance or work that needs quick decisions.",
    love: "You love expressively and warmly and want every day to feel alive. You need clear responses, and long silences make you anxious.",
    zone: "the heart, circulation and sleep",
    care: "Cut caffeine in the afternoon, do gentle continuous exercise, and have at least half an hour of quiet before bed",
    boost: "Fire: morning sunlight, red and orange, the south, meeting people, and voicing your opinion",
  },
  earth: {
    finance:
      "Wealth for an Earth day master is Water. Your money comes from things that flow, such as trade, transport, communication and networks. You are good at storing, but need to let money circulate too.",
    love: "You love by caring and always being there, and show it through action. You need certainty, and may have to practise putting feelings into words.",
    zone: "the stomach, spleen and digestion",
    care: "Eat at regular times, cut down on sweets and very cold food, and walk for ten minutes after meals",
    boost: "Earth: ceramics, brown and yellow, a tidy home, and consistent routines",
  },
  metal: {
    finance:
      "Wealth for a Metal day master is Wood. Your money grows through selecting and pruning, such as high-quality work, specialist work, management and disciplined investment.",
    love: "You love seriously and honestly. Your words carry weight, so praise as often as you criticise, and the other person will see the care inside.",
    zone: "the lungs, airways and skin",
    care: "Practise deep breathing, look after the air in your bedroom, and drink enough water for your skin and airways",
    boost: "Metal: metal objects, white and silver, the west, clearing out what you do not use, and setting clear rules",
  },
  water: {
    finance:
      "Wealth for a Water day master is Fire. Your money comes from ideas that are made visible, such as media, marketing, knowledge, travel and work that relies on quick wits.",
    love: "You love deeply and flexibly and understand people easily, but need private space. Let the other person know that your quiet is not a withdrawal.",
    zone: "the kidneys, bladder, lower back and bones",
    care: "Drink enough water, keep your waist warm, and take sleep seriously",
    boost: "Water: being near water, black and dark blue, the north, writing a journal, and quiet time alone",
  },
};

export const CAREER_GROUP: Record<GodGroup, string> = {
  companion:
    "Your month pillar belongs to the peers group, so networks, teams or freelance work suit you. Competition improves you, but put profit-sharing agreements in writing.",
  output:
    "Your month pillar belongs to the output group. Income comes from skill, creativity, teaching, communication or making your own products. The more your work is seen, the more money follows.",
  wealth:
    "Your month pillar belongs to the wealth group. You suit trade, money management, sales and work measured in numbers. Consistency pays better than one big risk.",
  officer:
    "Your month pillar belongs to the position group. You grow well in organisations, government, law, management or work with clear standards. Reputation and credibility are your assets.",
  resource:
    "Your month pillar belongs to the knowledge group. Income follows from expertise, certification, research, consulting or caring for people. Investing in learning usually pays off for you.",
};

export const SPOUSE_GROUP: Record<GodGroup, string> = {
  companion:
    "Your partner palace is the same element as you. A partner is often like an equal friend: you understand each other, but neither gives way easily. It helps to be clear about who decides what.",
  output:
    "Your partner palace is the element you produce. You tend to be the one who cares and indulges, and your partner helps you relax and have fun. Watch for giving so much that you forget to say you would like to receive, too.",
  wealth:
    "Your partner palace is your wealth element. A partner is often good at managing and helps life take shape. Talking early about money and shared goals makes the relationship secure.",
  officer:
    "Your partner palace is the element that governs you. A partner is often disciplined, serious or has high standards, and helps you mature. Talk things through with reason so that good intentions do not become control.",
  resource:
    "Your partner palace is the element that supports you. A partner is often warm, understanding and a place to rest. Watch for leaning so much that the other person becomes the only carer.",
};

export const ROOT_GROUP: Record<GodGroup, string> = {
  companion: "Your roots have siblings, relatives or friends your own age as an important force. You learned to share and to stand on your own from childhood.",
  output: "Your roots gave you room to talk, play and experiment. You were your own person from early on, sometimes at odds with the rules of the house.",
  wealth: "Your roots valued earning a living and realism, so you understood the worth of money early and often want to help at home.",
  officer: "Your roots had clear rules, order or expectations, which made you responsible early. As an adult you can choose which rules to keep.",
  resource: "Your roots had elders who taught you or stood behind you. What you were taught as a child is a compass you still use, even when you do not notice.",
};

export const PARENT_GROUP: Record<GodGroup, string> = {
  companion: "With parents and siblings, you want to be treated as an equal adult. Being clear about each person's boundaries reduces comparison.",
  output: "With parents and siblings, you bring colour and say what others avoid. Choose the time and tone well, and your sincerity will be heard.",
  wealth: "With parents and siblings, you often take care of spending or practical matters. Agree clearly on who is responsible for what so it does not all fall to you.",
  officer: "With parents and siblings, you sense expectations quickly. It is all right to say how much you can manage now, and it does not make you a worse child.",
  resource: "With parents and siblings, you receive a lot of care or advice. Take a turn at asking and caring back, and the relationship will deepen.",
};

export const CHILD_GROUP: Record<GodGroup, string> = {
  companion: "With children or younger people, you are like a friend they can tell anything. In later life, friends and shared activities bring happiness.",
  output: "With children or younger people, you pass on creativity and the courage to express. Later life suits crafts, teaching or storytelling.",
  wealth: "With children or younger people, you teach practical living and planning well. In later life you still enjoy looking after assets or a small business.",
  officer: "With children or younger people, you give principles and discipline. Remember to add praise. In later life you still have a role people respect.",
  resource: "With children or younger people, you are an adviser and a refuge. Later life suits reading, learning and a peaceful life.",
};

export const PILLAR_STAGES: readonly {
  key: "year" | "month" | "day" | "hour";
  label: string;
  from: number;
  to: number;
}[] = [
  { key: "year", label: "Year pillar years: roots", from: 0, to: 16 },
  { key: "month", label: "Month pillar years: building", from: 16, to: 32 },
  { key: "day", label: "Day pillar years: self and partnership", from: 32, to: 48 },
  { key: "hour", label: "Hour pillar years: the fruits of life", from: 48, to: 120 },
];

export const STAGE_GROUP: Record<GodGroup, string> = {
  companion: "Friends, siblings and people your age strongly affect your direction now. It is a time of standing on your own and choosing whom to walk with.",
  output: "This period stands out for expression, skill and trying new things. Your work can speak for you.",
  wealth: "This period stands out for earning and managing wealth. You learn the value of money, time and your own effort.",
  officer: "This period stands out for responsibility, rules and being given important roles. Pressure rises along with credibility.",
  resource: "This period stands out for learning and receiving support. Teachers, elders or knowledge open the way for you.",
};

export const DECADE_GROUP: Record<GodGroup, { title: string; first: string; second: string }> = {
  companion: {
    title: "A decade of standing on your own",
    first: "Friends, networks and rivals play a large part. You feel confident and want to do things your way. Keep personal and shared money clearly apart from the start.",
    second: "Your circle of friends and team grows firmer. Good for cooperation with clear agreements. Spending on those around you tends to rise, so set a budget first.",
  },
  output: {
    title: "A decade of skill and output",
    first: "Creativity and the courage to express yourself come forward. Good for trying new things, producing work and finding your own voice.",
    second: "The skills you have gathered begin to pay off. Good for teaching, expanding, or giving shape to what you love. Rest enough, as this phase uses a lot of energy.",
  },
  wealth: {
    title: "A decade of wealth and management",
    first: "Money, resources and opportunities often call for decisions. Good for learning about finance and choosing chances you can look after.",
    second: "Time to make wealth secure. Good for building systems, saving and reducing unnecessary burdens. Do not let work squeeze out health and those close to you.",
  },
  officer: {
    title: "A decade of duty and reputation",
    first: "Responsibility and expectations increase. Rules or a new role help you grow. Good for exams, achievements within a system, and training discipline.",
    second: "The role you were given becomes more secure, with steady pressure. Keep the boundary between work and life, and ask for help before you are worn out.",
  },
  resource: {
    title: "A decade of learning and support",
    first: "Teachers, elders or new knowledge open the way. Good for study, changing fields or laying long-term foundations.",
    second: "Knowledge and supportive people become a real refuge. Good for building expertise, home matters and inner care. Beware of waiting to be ready until the moment passes.",
  },
};

export const ANNUAL_GROUP: Record<GodGroup, { title: string; text: string }> = {
  companion: {
    title: "A year of friends and competition",
    text: "Your network opens the way, but money tends to go out to those around you. Make agreements clear before investing together or lending.",
  },
  output: {
    title: "A year of output and expression",
    text: "Good for launching work, learning new skills and letting people see your ability. Watch strong words with people in authority.",
  },
  wealth: {
    title: "A year of wealth and opportunity",
    text: "There are ways to earn to choose from. Good for organising finances. Pick chances you can look after, and do not forget to rest.",
  },
  officer: {
    title: "A year of duty and position",
    text: "Responsibility increases. Good for exams, promotion or putting life in order. Look after stress from the start of the year.",
  },
  resource: {
    title: "A year of learning and support",
    text: "Good for study, important documents and asking elders for advice. Watch for thinking so long that you never act.",
  },
};

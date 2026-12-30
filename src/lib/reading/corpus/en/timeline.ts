import type { BhumiId, PlanetRelation, ThaksaPlanet } from "@/lib/astrology";

export type Trend = "rise" | "steady" | "guard";
export type Stage = "youth" | "adult" | "elder";

export const PERIOD_TEXT: Record<
  ThaksaPlanet,
  { title: string; nature: string; byStage: Record<Stage, string> }
> = {
  1: {
    title: "A time of standing on your own",
    nature: "The Sun's period brings light, reputation and greater responsibility.",
    byStage: {
      youth: "A child in this period has a clear sense of self, likes to be recognised, and learns best when trusted to do things alone.",
      adult: "People begin to see your work and remember your name. It is a good time to take a position, step forward, or do something that carries your name.",
      elder: "Your words carry weight, and younger people come to you for guidance. Take good care of your heart and eyesight.",
    },
  },
  2: {
    title: "A time of the heart and close bonds",
    nature: "The Moon's period brings gentleness, popularity, and change that comes in waves.",
    byStage: {
      youth: "Feelings and the mood at home matter a great deal now. The love and understanding received will become inner security for life.",
      adult: "Relationships, family and work that needs understanding people stand out. Moving, changing jobs or starting a home comes easily.",
      elder: "A time to be with loved ones and good memories. Keep your sleep and emotions steady.",
    },
  },
  3: {
    title: "A time of action and struggle",
    nature: "Mars's period brings energy, courage and intense competition.",
    byStage: {
      youth: "Playful, brave and full of energy. Sport and physical activities help turn impatience into discipline.",
      adult: "Good for pioneering, changing fields, or fighting for what you believe in. Results come as fast as the effort you put in, but temper and risk need control.",
      elder: "You still have drive and the desire to do things. Use it on hobbies that move the body moderately, and watch for falls or small accidents.",
    },
  },
  4: {
    title: "A time of knowledge and negotiation",
    nature: "Mercury's period brings quick wits, learning, and new paths through people.",
    byStage: {
      youth: "The mind is at its most open. Reading, languages and good friends will shape direction more than exam scores.",
      adult: "Trade, paperwork, communication and multiple incomes stand out. A good period for further study and widening your network.",
      elder: "Your mind is still sharp and enjoys new things. Writing, teaching or sharing experience keeps your heart fresh.",
    },
  },
  7: {
    title: "A time of ripening and patience",
    nature: "Saturn's period brings lessons about responsibility, time and true foundations.",
    byStage: {
      youth: "There may be more rules or burdens than friends of the same age have. The patience gained is capital others do not possess.",
      adult: "Work gets heavier and results come slowly, but what you build now lasts longest. Good for organising life, clearing debt and settling down.",
      elder: "A time of stillness and letting go of what is unnecessary. Look after bones and joints, and do not stay alone for too long.",
    },
  },
  5: {
    title: "A time of wisdom and kindness",
    nature: "Jupiter's period brings teachers, opportunity, and growth that comes from doing right.",
    byStage: {
      youth: "Kind elders and good teachers appear. Studies advance once you understand what the learning is for.",
      adult: "A time of expansion in knowledge, position, family and means. Advice from elders is precious, and helping others comes back as opportunity.",
      elder: "A time to harvest respect and peace. Sharing knowledge and doing good bring fulfilment.",
    },
  },
  8: {
    title: "A time of upheaval and ambition",
    nature: "Rahu's period brings ambition, the unexpected, and doors to an unknown world.",
    byStage: {
      youth: "A time of wanting to try and to know. An adult you can talk to about anything helps courage go the right way.",
      adult: "A chance to leap far through something new, another place or technology, with temptation of equal size. Check carefully before signing or committing large sums.",
      elder: "You may have to adapt without warning. Keep your routine, attend health checks, and beware of financial scams.",
    },
  },
  6: {
    title: "A time of pleasure and wealth",
    nature: "Venus's period brings love, beauty, comfort and easier finances.",
    byStage: {
      youth: "Charm and many friends. Art, music or favourite activities become a stage for discovering yourself.",
      adult: "Love, marriage, money and creative work look favourable. Build up wealth while also enjoying life.",
      elder: "Life the way you like it, with the people you love. Small daily joys are precious. Watch sugar and look after your kidneys.",
    },
  },
};

export const BHUMI_PERIOD: Record<BhumiId, string> = {
  boriwan: "The ruling planet holds the Retinue position, so the people close to you are both the support and the lesson of this period.",
  ayu: "The ruling planet holds the Life position, so living conditions, health and lifestyle changes matter a great deal.",
  det: "The ruling planet holds the Power position. Decision-making and reputation will gradually come into your hands.",
  sri: "The ruling planet holds the Fortune position, which tradition singles out for luck, charm and prosperity.",
  mula: "The ruling planet holds the Foundation position, a good time to build assets and roots.",
  utsaha: "The ruling planet holds the Effort position. You get what you put in; work hard with direction and it will show.",
  montri: "The ruling planet holds the Patron position. Elders or experienced people support you, so do not hesitate to ask for advice.",
  kalakini: "The ruling planet holds the Misfortune position. Go carefully, and look more closely at paperwork, health and whom you trust.",
};

export const HOUSE_FOCUS: readonly { topic: string; rise: string; guard: string }[] = [
  {
    topic: "identity and new beginnings",
    rise: "What stands out is you. Personality, health and confidence can develop a lot, a good time to start what you have long wanted to do.",
    guard: "The main task is looking after yourself, both body and confidence. Find your footing slowly before taking on something new.",
  },
  {
    topic: "money and assets",
    rise: "What stands out is money. Channels for earning and saving are clearer than in other periods.",
    guard: "The main task is money. Control spending, avoid new debt, and keep a reserve for the unexpected.",
  },
  {
    topic: "learning, friends and communication",
    rise: "What stands out is learning and your network. New acquaintances and skills will open the way.",
    guard: "The main task is communication and choosing company. Read everything before signing, and reread messages before sending them on a bad day.",
  },
  {
    topic: "family and home",
    rise: "What stands out is home and family. You may build or improve a home, and family ties grow closer.",
    guard: "The main task is at home. There may be family care or a move to manage. Divide time and duties clearly.",
  },
  {
    topic: "creativity, love and children",
    rise: "What stands out is creativity, love and children. Work done with love will grow.",
    guard: "The main task is expectations about love or children, and about taking chances. Let everything grow at its own pace.",
  },
  {
    topic: "health, workload and problem-solving",
    rise: "What stands out is problem-solving. You overcome obstacles and rivals through patience.",
    guard: "The main task is health, debt and workload. Put important things first, and ask for help before you are worn out.",
  },
  {
    topic: "partnership and marriage",
    rise: "What stands out is partnership, in love and in business. You may meet someone who complements you.",
    guard: "The main task is relationships and contracts. Hear the other side out, and put agreements in writing.",
  },
  {
    topic: "transition and faraway places",
    rise: "What stands out is transition. Closing old matters, moving away or learning something deep leads to a new chapter.",
    guard: "The main task is change you did not choose. Save, insure yourself sensibly, and give yourself time to adjust.",
  },
  {
    topic: "mentors, education and foreign lands",
    rise: "What stands out is teachers, elders, education and long journeys. Someone opens the way at just the right moment.",
    guard: "The main task is belief and elders' expectations. Listen with respect, then choose by your own reasoning.",
  },
  {
    topic: "career and reputation",
    rise: "What stands out is work. You may be promoted, expand a business, or produce something people remember.",
    guard: "The main task is pressure at work. Choose work that makes a real difference, and protect your reputation by doing what you say.",
  },
  {
    topic: "income, good fortune and networks",
    rise: "What stands out is gains and networks. Friends and allies bring opportunities, and many hopes start to come true.",
    guard: "The main task is choosing allies and managing expectations about returns. Do not put money in because a friend did without studying it.",
  },
  {
    topic: "inner rest and behind-the-scenes work",
    rise: "What stands out is your inner world. Behind-the-scenes work, foreign places or helping others brings deeper results than can be seen.",
    guard: "The main task is hidden expenses and tiredness you have told no one about. Cut what is unnecessary and give time to rest.",
  },
];

export interface BandText {
  open: string;

  advice: string;

  reflect: string;
}

export const BAND_TEXT: readonly Record<Trend, BandText>[] = [

  {
    rise: {
      open: "The early years have strong support from the stars. What you received from home, teachers or your own talent begins to show early.",
      advice: "Give the chance to try many things, then choose one to keep up. Praise for effort goes further than praise for results.",
      reflect: "Think of what you did well and enjoyed at that age. Often that is a talent still waiting to be picked up again.",
    },
    steady: {
      open: "The early years lay foundations gradually, with bright days and days of adjustment. Small experiences shaped habits that stayed with you.",
      advice: "Build good routines and the courage to ask questions. These two are worth more than hurrying to be good.",
      reflect: "Many of your good habits today began in this period. Try thanking someone who stood by you then.",
    },
    guard: {
      open: "The early years bring tests that make you grow up faster than your friends, perhaps at home, at school, or in the feeling that few people understand.",
      advice: "One adult who listens without judging helps most of all. Everyone moves at a different speed, and they do not have to match.",
      reflect: "If that time was hard for you, know that you came through on your own strength, and today you can look after that child.",
    },
  },

  {
    rise: {
      open: "Early adulthood is wide open. Opportunity, people and courage come together, and decisions made now have extra momentum.",
      advice: "Choose work for what you will learn before the salary, and start saving from your first month of income, even a little.",
      reflect: "You were braver then than you think. Bring that same courage to whatever you are hesitating over today.",
    },
    steady: {
      open: "Early adulthood is a time of trial and error. Some things go well, some need a change of route, and all of it shows you who you are.",
      advice: "For each job or relationship, decide what you want to learn and review it every six months. Changing direction is not wasted time.",
      reflect: "The winding road of those years gave you skills you use every day, even if they are not on your résumé.",
    },
    guard: {
      open: "Early adulthood may feel slower than it does for others, or make you find your footing again. This is a time to build the base before the image.",
      advice: "Keep cash available, avoid guaranteeing loans or large debts, and stay close to people who make you want to improve.",
      reflect: "The difficulty of that time taught you to judge people and chances better, an expensive lesson you will not have to pay for twice.",
    },
  },

  {
    rise: {
      open: "The building years pick up speed. What you gathered earlier starts to pay off, and work, means and family can move up together.",
      advice: "Focus on the two or three things with the greatest effect, negotiate your worth boldly, and build a system or team before the work overflows.",
      reflect: "Much of what you made in those years is still working for you. See what you did right and repeat it in a lighter form.",
    },
    steady: {
      open: "The building years move ahead steadily. Progress comes in steps, and work, home and your own time need balancing.",
      advice: "Set five-year goals you can measure, then break them into things you can do each quarter. Consistency is your advantage.",
      reflect: "You carried several roles at once in those years. The balance you found then can still serve as a model.",
    },
    guard: {
      open: "The building years bring pressure from several sides at once. The chart advises a skilful defence: protect what matters first, then expand.",
      advice: "Drop burdens that create no value, clear high-interest debt, have a yearly health check, and postpone big investments until you have all the facts.",
      reflect: "Holding everything together through that time was an achievement in itself, even if no one gave you an award.",
    },
  },

  {
    rise: {
      open: "The first harvest arrives with authority. Experience turns into credibility, and the opportunities that find you are of higher quality.",
      advice: "Choose work that uses wisdom more than effort, start passing knowledge to your team, and build retirement savings quickly while income is good.",
      reflect: "The reputation and network from those years still bear fruit. Look after those relationships.",
    },
    steady: {
      open: "Midlife is a time to review what truly matters. Outer life is fairly settled, while inside you are asking for new meaning.",
      advice: "Give health and relationships as much time as work, and start the small project you want to do before fifty.",
      reflect: "The questions you asked yourself then brought you here. See how today's answers have changed.",
    },
    guard: {
      open: "Midlife has points where you must slow down, perhaps over work, health or family. The chart advises putting home and heart in order before setting off again.",
      advice: "Make an emergency money plan, review contracts and partners, and do not postpone the doctor. One step back now is worth it in the long run.",
      reflect: "Slowing down then helped you choose more clearly who and what deserve your remaining energy.",
    },
  },

  {
    rise: {
      open: "The years of authority open wide. Honesty and persistence come back as respect, income, and people ready to help.",
      advice: "Act as an adviser or supporter, turn some assets into regular income, and begin living the way you have long waited for.",
      reflect: "Your success in those years helped more people than you know. If you get the chance, let them thank you.",
    },
    steady: {
      open: "The years before transition pass smoothly, a good time to organise assets, roles and unfinished dreams.",
      advice: "Rehearse retirement one day a week, find a hobby that comes with friends, and put important papers in order.",
      reflect: "The simplicity you created then is the base of today's ease.",
    },
    guard: {
      open: "These years call for slowing down and protecting what you have. Health and money need attention more than expansion.",
      advice: "Avoid investments you do not understand, share work with the next generation, have thorough health checks, and talk openly with family about the future.",
      reflect: "Keeping what you had through that time took more wisdom than building anew, and you did it.",
    },
  },

  {
    rise: {
      open: "The later years are bright and warm. You can rest in what you have built, among people who love and respect you. Joy comes from giving and from being fully yourself.",
      advice: "Spend time with loved ones and on what you want to do without waiting for a special occasion. Share your stories, and look after your body so you can keep travelling.",
      reflect: "",
    },
    steady: {
      open: "The later years are peaceful and simple. Life has its own rhythm, and security comes from good routines and relationships you have cared for.",
      advice: "Keep walking, seeing friends, and learning one new thing a week. Make your assets clear for everyone's peace of mind.",
      reflect: "",
    },
    guard: {
      open: "The later years ask for finer care of body and heart. When you let go of what is beyond you, peace takes its place.",
      advice: "Have someone trustworthy help with papers and money, make the home safe, keep medical appointments, and tell those close to you when you need help.",
      reflect: "",
    },
  },
];

export const SUB_PLANET_TEXT: Record<ThaksaPlanet, string> = {
  1: "The Sun as sub-period highlights duty, honour, and letting people see your work.",
  2: "The Moon as sub-period highlights feelings, family, and small changes in daily life.",
  3: "Mars as sub-period highlights action, competition, and guarding against impatience.",
  4: "Mercury as sub-period highlights negotiation, study, documents and short trips.",
  5: "Jupiter as sub-period highlights elders, knowledge, and chances earned by the good you have done.",
  6: "Venus as sub-period highlights love, money and enjoyment.",
  7: "Saturn as sub-period highlights responsibility, delay and putting things in order.",
  8: "Rahu as sub-period highlights sudden change, new desires and careful checking.",
};

export const RELATION_TEXT: Record<PlanetRelation, string> = {
  same: "The main and sub-period planets are the same, so its energy is at full strength. This opening phase sets the direction for the whole cycle.",
  friend: "The two planets are friends. Things flow, people help, and it is a good time to move ahead with what you have prepared.",
  ally: "The two planets are allies. They reinforce each other and can achieve big things given a clear goal.",
  element: "The two planets share an element. The rhythm of life is in harmony, good for building on what you already do.",
  neutral: "The two planets are neutral to each other. Results follow what you do, with no particular push or resistance.",
  mixed: "The two planets are both rivals and element partners. There is friction at first, but good results once they adjust.",
  enemy: "The two planets are rivals. There may be interruptions or disagreements. Do one thing at a time, say less, and avoid big decisions on heated days.",
};

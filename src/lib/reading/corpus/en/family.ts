import type { Dignity, PlanetId } from "@/lib/astrology";

export const HOME_SIGN: readonly { bond: string; home: string; practice: string[] }[] = [
  {
    bond: "Your home has high energy. People speak frankly and each has a leader's streak, so there is plenty of love and plenty of clashes. You may have had to rely on yourself early, and that strength later became something the family depends on.",
    home: "A suitable home has sunlight, room to move, and freedom to decorate as you like. You are likely to move or renovate several times.",
    practice: ["Agree never to discuss important matters while angry", "Find a physical activity the family can do together"],
  },
  {
    bond: "Family is your solid root. Love is shown through food, care and being together. People at home may change their minds slowly, but never abandon one another on hard days.",
    home: "You suit owning a house or land from your working years. A home with a garden, natural wood and a kitchen that is really used supports your chart.",
    practice: ["Make a regular family meal a tradition", "Talk clearly about family assets while everyone is still at ease"],
  },
  {
    bond: "Your home is full of talk. Siblings or relatives near your age play a big role. Everyone is busy yet always in touch, and sometimes there is a lot of talking without saying what you really feel.",
    home: "A suitable place is easy to travel from and near bookshops, cafés or somewhere to learn. You may live in two places or move for work.",
    practice: ["Call home once a week for no particular reason", "Ask one question deeper than \"Have you eaten?\""],
  },
  {
    bond: "Family ties are close, especially with your mother or the woman who raised you. The mood at home affects your whole day. You are the one who keeps the family's stories and passes them on.",
    home: "Home is where you recharge. Living near water, or in a neighbourhood you have known since childhood, brings particular calm.",
    practice: ["Write down the elders' stories or recipes", "Learn to tell what you can help with from what they need to learn themselves"],
  },
  {
    bond: "Your family shares dignity and pride. One person is clearly the centre of the home, and often the family's hopes rest on you. There is much warmth, though sometimes it arrives with expectations.",
    home: "An airy home with space to receive guests suits this chart. You are likely to have a home that others admire.",
    practice: ["Praise people at home in front of others sometimes", "Tell your family frankly which dreams are yours and which you are living for someone else"],
  },
  {
    bond: "People at home care through action more than sweet words. You may have grown up with criticism meant to improve you, which made you capable and careful, but deep down you still want to hear their praise.",
    home: "An orderly, well-ventilated home with a clear work corner makes life smoother. Check the structure and papers closely before buying, which you already do well.",
    practice: ["Say thank you for the things people do so often that they go unnoticed", "Put in writing how you and your siblings share the care of elders"],
  },
  {
    bond: "You are often the go-between who keeps the family talking. You love peace and avoid taking sides. It is a valuable ability, but doing it alone for long will wear you out.",
    home: "A beautiful, balanced, well-lit home affects your mood directly. Buying a home with a partner or relative looks favourable when the papers are clear.",
    practice: ["Let the people in a dispute talk to each other directly sometimes", "Make one corner of the home a resting place that is only yours"],
  },
  {
    bond: "The family has deep matters that are rarely spoken about, and the bond is strong and complicated. You have sensed what no one mentions since childhood. As an adult you have the power to change old patterns for the better.",
    home: "A home with plenty of privacy suits you. Repairing or giving an old house new life is good for both heart and wealth.",
    practice: ["Choose one old matter you are ready to talk about, and begin by listening", "Put inheritance and ownership papers in order"],
  },
  {
    bond: "Your home values education, morality or faith, and there is often an elder who sets an example. The atmosphere is open and free, though people may live far apart.",
    home: "You live well in a spacious home with books, a view, or a school or temple nearby. You may settle in another region or abroad.",
    practice: ["Plan one trip together each year, even a short one", "Listen to different beliefs at home without needing a conclusion"],
  },
  {
    bond: "Your family taught you responsibility early. There may have been burdens or strict rules in childhood. Love at home shows as duty more than words, and as an adult you are often the pillar everyone trusts.",
    home: "A home is a long-term investment that pays off for you, and your housing becomes more secure with age. Choose a strong structure and an area that grows slowly but surely.",
    practice: ["Tell people at home you love them, or hug them, even if it is awkward at first", "Share the family's financial load openly with your siblings"],
  },
  {
    bond: "Your home is like no one else's. The family may take an unusual form, or you may be the one who thinks most differently. Some close friends are like real relatives to you.",
    home: "A modern, flexible place, or a community with shared interests, suits you. You may move suddenly, so keep some savings for it.",
    practice: ["Explain your choices to family using simple examples", "Keep at least one small family tradition"],
  },
  {
    bond: "Your family is gentle and ready to sacrifice, so the line between your matters and theirs is very thin. You feel so much for others that you sometimes carry sorrow nobody asked you to.",
    home: "A quiet home near water, or with a corner for prayer or music, heals you. Check regularly for leaks and damp.",
    practice: ["Help family within your means, and say clearly how much money or time you can give", "Have quiet time of your own at home every day"],
  },
];

export const HOME_LORD_IN_HOUSE: readonly string[] = [
  "Family matters are very close to you. You are someone the home relies on, and you tend to receive support when starting something new.",
  "Home and money support each other. You may gain wealth through family, or build your position from property or a home business.",
  "Siblings, relatives and neighbours play a large role. Moving, or going back and forth between two homes, is normal for this chart.",
  "The ruler of your home house is in its own place. Family roots are firm, with signs of a settled home and a peaceful later life.",
  "Home is a place of joy and children. Young ones bring brightness, and you tend to make your home a creative space.",
  "The family has burdens or health matters to look after, and you are often the one who gets up and handles them. Share the duties and keep debt papers clear.",
  "Your partnership and family are closely tied. Your partner helps build the home, so let both families get to know each other and respect boundaries.",
  "The family goes through a major change, such as inheritance, moving away or starting over, which gives you a deeper understanding of what home means than most people have.",
  "Family encourages education and good values. There are elders behind you, and you may have a home in another region or near a place of learning.",
  "Family is linked to your career. You may take over a business or be driven by home, and your success is something everyone is proud of.",
  "Family and relatives bring opportunities. Your dream of a home is likely to come true with help from people around you.",
  "You may live away from where you were born, or be distant from family at times. Peace comes when you build a home your own way and forgive what has passed.",
];

export const HOME_LORD_DIGNITY: Record<Dignity, string> = {
  uch: "The ruler of your home house is exalted. You may live in a fine home or have a family that lifts your position.",
  kaset: "The ruler of your home house is in its own sign. Your home is on firm ground, and family is something you can truly rely on.",
  pra: "The ruler of your home house is in detriment. It may take several rounds to understand one another, but your consistency will slowly change the atmosphere.",
  nich: "The ruler of your home house is in its fall. You may have to create warmth yourself, and that will become the best inheritance you pass on.",
  none: "",
};

export const PLANET_IN_HOME: Record<PlanetId, string> = {
  1: "The Sun gives the father or head of the household great influence. The home has honour but needs room for everyone to have a say.",
  2: "The Moon ties you to your mother and birthplace. The mood at home is gentle, and you may move with the rhythm of life.",
  3: "Mars makes the home lively and quick to clash. Take care with electricity, sharp objects and building work.",
  4: "Mercury makes the home a place to talk, learn or work. It suits a home-based business.",
  5: "Jupiter protects home and family. There are kind elders, and you may have a spacious home.",
  6: "Venus makes the home beautiful and pleasant, with joy in decorating and family gatherings.",
  7: "Saturn brings duties towards elders at home. Your own home may come late but solidly, and your patience is the pillar.",
  8: "Rahu brings surprises about where you live. Check documents twice before buying or selling a home.",
  9: "Ketu ties you to an old house, ancestors, or sacred things in the home.",
  0: "Uranus makes your home unlike anyone else's. You may move suddenly or use a lot of technology at home.",
};

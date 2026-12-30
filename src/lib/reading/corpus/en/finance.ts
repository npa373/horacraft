import type { Dignity, PlanetId } from "@/lib/astrology";

export const WEALTH_SIGN: readonly {
  foundation: string;
  spending: string;
  leak: string;
  saving: string[];
}[] = [
  {
    foundation:
      "Your money comes from daring to start and from speed. Significant income often arrives when you are the first to act. Your financial base rises quickly and needs a system to help it last.",
    spending: "You buy quickly and dislike long haggling. What you buy usually answers the desire of the moment. The good part is that you waste no time; the risk is things used only once.",
    leak: "The leak is spending on impulse, and investing because you are afraid of missing out.",
    saving: [
      "Wait 24 hours before buying anything that costs more than a day's income",
      "Set an automatic savings transfer for payday, before there is a chance to spend",
      "Keep a separate \"try something new\" budget, and stop for the month when it runs out",
    ],
  },
  {
    foundation:
      "You have a solid financial base, build wealth gradually, and have an instinct for what will hold its value. Money tends to stay with you when it becomes something real, such as land, gold or a tangible business.",
    spending: "You are happy to pay for quality and comfort. One good thing that lasts ten years pleases you more than several cheap ones.",
    leak: "The leak is small regular pleasures, such as good food, home décor and subscriptions you no longer use.",
    saving: [
      "Build up assets you truly understand in equal monthly amounts",
      "Review regular expenses every three months and cut the ones you had forgotten",
      "Keep some cash in reserve; do not hold everything in assets that are hard to sell",
    ],
  },
  {
    foundation:
      "Your money travels with information and people. You are able to earn in more than one way at once, so your base is flexible. If one source stalls, another is there to support you.",
    spending: "You spend on learning, communication devices and seeing friends. Each item is small, but there are usually more of them than you remember.",
    leak: "The leak is many small expenses, and courses or tools you bought and never opened.",
    saving: [
      "Use an app that sorts spending into categories automatically, and check it just once a week",
      "Separate accounts by income source so you can see which is most worth your time",
      "Learn something new once you have earned at least once from the last thing you learned",
    ],
  },
  {
    foundation:
      "For you, money means safety for the people at home. You save well when there is someone to look after. Income may come in waves, but you usually have some set aside for the day it is needed.",
    spending: "You spend willingly on family, food and home. On tiring days you may shop to comfort yourself.",
    leak: "The leak is finding it hard to refuse relatives and friends, lending money, and paying for others without agreeing on it first.",
    saving: [
      "Build a six-month emergency fund before any other goal, and you will feel calmer at once",
      "Set family support as a clear monthly amount",
      "Lend only what you could manage without if it never came back",
    ],
  },
  {
    foundation:
      "Your fortune with money comes with reputation and trust. Income tends to rise when you dare to price your skill fairly, and finances improve visibly when your work carries your name.",
    spending: "You are generous, like treating people, and choose things that say who you are. Giving truly makes you happy; just check that you give from what is spare, not from what is needed.",
    leak: "The leak is spending to keep up appearances, and picking up the bill too often.",
    saving: [
      "Set a monthly budget for treats and gifts, so you can be generous without worrying later",
      "Invest in skills and reputation in your field, the assets that pay you best",
      "Set a savings target you would be proud of and track it where you can see it",
    ],
  },
  {
    foundation:
      "You have a head for numbers and value. Income comes from care and expertise that others cannot easily replace. Your finances grow by accumulation, with almost no surprises if you plan.",
    spending: "You always compare before buying, and feel guilty spending on yourself, even when it would help you work better.",
    leak: "The leak is opportunities missed through over-analysis, and health costs from long periods of overwork.",
    saving: [
      "Use a savings plan that is rebalanced once a year, then let the system work",
      "Make self-care a permanent budget category, so you need not ask yourself permission each time",
      "Set a decision date in advance; when you have eighty per cent of the information, choose",
    ],
  },
  {
    foundation:
      "Your money grows through cooperation. A good business partner, regular clients or a spouse you can discuss money with will lift your position. You are good at reaching terms that please everyone, a skill of real value.",
    spending: "You spend on beauty, clothes and good surroundings. You choose well, but sometimes buy because you feel bad for the seller or whoever is with you.",
    leak: "The leak is splitting costs that are not really equal, and business agreements that were never written down.",
    saving: [
      "Put every money agreement in writing, even with close friends",
      "Save together with someone you trust and review the numbers once a month",
      "Choose one category where you will pay for beauty, and save in the others",
    ],
  },
  {
    foundation:
      "You have deep instincts about money. You know where opportunity hides before others do, and handle large sums well under pressure. There are usually one or two major turning points that change your standard of living.",
    spending: "You keep money matters private and spend little on ordinary things, but go all in when you believe in something.",
    leak: "The leak is putting everything on one investment, and debts or shared obligations you took on without telling those close to you.",
    saving: [
      "Keep high-risk investments to no more than a tenth of your total assets",
      "Clear high-interest debt first; it is the most certain return there is",
      "Let at least one person you trust know your overall finances",
    ],
  },
  {
    foundation:
      "Your luck with money comes with knowledge, elders and travel. Someone often offers a chance at the right time. The base is good when you hold to honesty, and better still when a plan supports your generosity.",
    spending: "You spend on experiences, travel and education. You believe money always comes round again, so you spend by hope more than by numbers.",
    leak: "The leak is overestimating future income, and promising more help than you can give.",
    saving: [
      "Base your budget on the lowest-earning month of the past year",
      "Put half of any extra money straight into savings and enjoy the other half fully",
      "Keep a separate travel or learning fund, so using it does not touch your main money",
    ],
  },
  {
    foundation:
      "You can build wealth from nothing. Your money comes late but solidly, and the longer you stay in a field the more you earn. You have the discipline to wait for long-term returns, a rare advantage.",
    spending: "You are thrifty and always think of the future. Sometimes you are so strict with yourself that people close to you find it no fun to spend together.",
    leak: "The leak is the lost opportunity of leaving money idle, and burdens carried for others in the family.",
    saving: [
      "Put your retirement plan into numbers now, then invest long-term and let money work for you",
      "Set aside five to ten per cent for enjoyment, and spend it all without guilt",
      "Review your insurance so it fits the responsibilities you really have",
    ],
  },
  {
    foundation:
      "Your income often comes through unusual channels: technology, networks, or ideas nobody has tried. It may come in phases, some strong and some that require waiting, so you need a system to smooth it out.",
    spending: "You have little interest in trends, but will pay for equipment, innovation or anything you believe benefits many people.",
    leak: "The leak is experimental projects with no stopping point, and forgetting basics such as tax or receipts.",
    saving: [
      "Pay yourself a fixed salary, even when monthly income varies",
      "Set a spending cap and an end date for every experiment before you start",
      "Keep one day a month for financial paperwork",
    ],
  },
  {
    foundation:
      "Your money flows along with faith and kindness. Work that helps people or uses imagination can support you well. Numbers may seem vague to you, but once a person or a system helps organise them, your position strengthens quickly.",
    spending: "You spend by feeling, give easily, donate easily, and often cannot remember where the money went.",
    leak: "The leak is a soft heart, and believing offers that sound too good to be true.",
    saving: [
      "Automate everything: savings, housing and card payments",
      "Keep a separate account for donations and helping others, and use only what is in it",
      "Before joining any investment, always have someone good with numbers check the documents",
    ],
  },
];

export const WEALTH_LORD_IN_HOUSE: readonly string[] = [
  "Money comes to you directly through your own skill, personality and name. The more you develop yourself, the more your income moves with you.",
  "The ruler of your money house is at home, a position that both earns and keeps. Income from steady work or a business you run continuously brings the best results.",
  "Income comes from speaking, writing, selling, short trips, and working with siblings or friends. Work where you communicate every day is your golden channel.",
  "Money is tied to home, land and family. A household business, property, or working from home is a path that supports you.",
  "Income comes from creativity, work you love, children, teaching, entertainment, or well-studied investments. Avoid gambling without information behind it.",
  "Money comes from solving problems for others: service, health, law or complex systems. It takes real effort, but it is income competitors find hard to take. Handle debt with discipline.",
  "Income grows with a partner, clients or a spouse who support one another. Fair negotiation and contracts are the key. Choose the right people and the money will follow.",
  "Money often comes through other people's resources or what is overlooked, such as finance, insurance, inheritance, research or restoring old things. The ups and downs are strong, so keep more in reserve than most people.",
  "Income comes with knowledge, foreign countries, education, religion or supportive elders. Investing in a licence, a degree or a specialist skill pays you back well.",
  "Money grows with your position and results. Career progress is the main route, and staying in one field long enough to be known will change your level of income.",
  "This position is strong for gains. Income comes from several directions, and networks and friends bring opportunities. A side income alongside your main work suits you very well.",
  "Money comes in but flows out easily. Income often comes from behind-the-scenes work, foreign places, hospitals, or jobs that need quiet. Keeping savings somewhere hard to withdraw from will help a lot.",
];

export const WEALTH_LORD_DIGNITY: Record<Dignity, string> = {
  uch: "The ruler of your money house is exalted, with potential for a large sum at the right moment. Prepare your knowledge before the chance arrives.",
  kaset: "The ruler of your money house is in its own sign and stable in itself. Even when the economy swings, you find a way to keep steady.",
  pra: "The ruler of your money house is in detriment. Income often comes from outside your original field, and trying new channels with a plan will help.",
  nich: "The ruler of your money house is in its fall. You need to build financial discipline yourself rather than lean on luck. Once you do, it is a base no one can take away.",
  none: "",
};

export const PLANET_IN_WEALTH: Record<PlanetId, string> = {
  1: "The Sun brings income from position, public service or leadership, along with some spending for the sake of status.",
  2: "The Moon makes money come and go in waves, like the tide. It favours work involving women, food and large numbers of customers.",
  3: "Mars gives strong earning drive: quick to get, quick to spend. It suits competitive work, technical trades, or pay based on results.",
  4: "Mercury brings income from negotiation, trade, documents and information, usually through more than one channel.",
  5: "Jupiter protects your wealth. Elders lend support, and the more you use knowledge and honesty, the more it grows.",
  6: "Venus is directly a planet of wealth. Finances flow, with good income from art, beauty, entertainment and service.",
  7: "Saturn makes money come late and in exchange for persistence, but it stays. It suits land and long-term investment.",
  8: "Rahu brings large, unexpected luck with risk to match. Lock in gains and avoid shortcuts that are not transparent.",
  9: "Ketu brings income from something specialised or related to belief. Your instincts about money are good, but always check the figures twice.",
  0: "Uranus brings income from technology or new ideas. Money arrives suddenly and changes fast, so keep some cash available.",
};

export const INCOME_CHANNELS: readonly string[][] = [
  ["A business you start yourself", "Sport and fitness", "Engineering, technical trades, automotive", "Commission-based sales"],
  ["Property and agriculture", "Quality food and drink", "Jewellery and crafts", "Banking and finance"],
  ["Media, content and writing", "Online trading", "Translation and language teaching", "Agency and brokerage"],
  ["Restaurants and accommodation", "Childcare or elderly care", "Products for home and family", "Family business"],
  ["Management and team leadership", "Entertainment and events", "Personal branding", "Government or large organisations"],
  ["Accounting, auditing, data analysis", "Health and nutrition", "Editing and quality control", "Specialist consulting"],
  ["Design, fashion and beauty", "Law and mediation", "Public relations", "Business partnerships"],
  ["Investment and insurance", "Research and investigation", "Psychology and therapy", "Restoration and recycling"],
  ["Education and training", "Tourism and international work", "Publishing and outreach", "Law or religious work"],
  ["Long-term project management", "Construction and infrastructure", "Civil service and state enterprises", "Businesses that demand high standards"],
  ["Technology and software", "Online platforms and communities", "Energy and innovation", "Social enterprise"],
  ["Music, film and photography", "Healing and meditation work", "Water-related or beverage business", "Charity and hospital work"],
];

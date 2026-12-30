import type { ElementId, PlanetId, ThaksaPlanet } from "@/lib/astrology";
import type { Dignity } from "@/lib/astrology";

export const SELF_LORD_IN_HOUSE: readonly string[] = [
  "Your life force is centred in yourself. You are self-reliant and know what you want, and the paths you choose tend to take you further than the ones others lay out for you.",
  "Your life is bound up with building security. You feel most yourself when you see your work turn into assets or something tangible. Your skills and your voice are important capital.",
  "You grow through communication, learning and meeting people. Siblings or friends shape your direction more than you might think. Work that involves movement and words suits you.",
  "Your roots are in home and family. However far you travel, the feeling that there is somewhere to return to is what gives you the courage to go on.",
  "Creativity and joy in what you do are your compass. When you work on something you love, you have many times your usual energy. Children or younger people often bring out your best side.",
  "You grow stronger by solving problems. Life may send you challenges often, but you have a special ability to handle what others give up on. Just remember that not every problem has to be yours.",
  "You learn about yourself through relationships. A life partner, business partner or thinking partner plays a very important role, so choosing who to walk with is a decision worth taking time over.",
  "Your life passes through major changes, and you always get up again. You are drawn to what lies beneath the surface. Moving somewhere new or changing careers may open the door to a truer self.",
  "You have a natural bond with teachers, elders and knowledge. Life tends to open up when you hold to the right principles. Lifelong learning and sharing what you know is the path that suits you.",
  "Who you are shows clearly through your work. You want to create something people remember and will take on more than your duty. Making time for private life means there will be people to celebrate your success with.",
  "You attract networks and opportunities, and friends often bring good things your way. Goals bigger than yourself give you energy, and you succeed faster alongside people who share the same dream.",
  "You have a deep private world and do well behind the scenes or somewhere quiet. Helping others without expecting anything back brings you fulfilment, and distant places often hold good things for you.",
];

export const SELF_LORD_DIGNITY: Record<Dignity, string> = {
  uch: "Your ruling planet is exalted, like standing on high ground, so your potential shows clearly. When an opportunity comes, you have enough momentum to take it.",
  kaset: "Your ruling planet is in its own sign. The foundation of your chart is solid, you can rely on yourself, and you usually find your feet again quickly after difficulty.",
  pra: "Your ruling planet is in detriment, so life often teaches you by asking you to adapt in unfamiliar places. The flexibility you build up is a strength others cannot copy.",
  nich: "Your ruling planet is in its fall. Early on you may feel you have to prove yourself more than others do, but the humility and effort you build will become lasting authority over time.",
  none: "Your ruling planet is in a neutral position, so results depend mostly on what you do. The more you put in, the more you get, and choosing your own way pays off more clearly than waiting for the right moment.",
};

export const PLANET_IN_SELF: Record<PlanetId, string> = {
  1: "Natural confidence and dignity. People often make you the leader even when you did not ask.",
  2: "A soft charm. You are approachable and sensitive to the feelings of those around you.",
  3: "Energy and courage. You act fast, and sport or physical activity is a good outlet.",
  4: "Good with words, quick-thinking, a fast learner, and younger-looking than your age.",
  5: "Elders are kind to you, you have wisdom, and you often escape trouble in unexpected ways.",
  6: "Charm and taste. People like being near you, and work with beauty or service supports you.",
  7: "Mature beyond your years, patient and serious. Life falls into place more and more as you get older.",
  8: "Ambitious and willing to take a different road, with a pull that people cannot quite explain.",
  9: "A sixth sense and an interest in the mind. You often know the answer before you can explain why.",
  0: "Independent and original. Life has turning points that keep leading you to something new.",
};

export const BIRTH_DAY_TEXT: Record<ThaksaPlanet, string> = {
  1: "People born on Sunday have the Sun as their birth planet, so they value dignity, are generous, and do things with determination. You work well when free to decide, and are most worn down by doing what you do not believe in.",
  2: "People born on Monday have the Moon as their birth planet, so they are gentle, imaginative and in tune with people's rhythms. You speak pleasantly and are easily liked. Just take care of yourself on days when your mood follows the atmosphere.",
  3: "People born on Tuesday have Mars as their birth planet, so they are hardworking, brave and dislike seeing injustice. You are who friends think of when they need someone real, and you will go far as you teach patience to walk beside courage.",
  4: "People born on Wednesday daytime have Mercury as their birth planet, so they are quick-witted, good negotiators and adapt well. Words are your wealth. Use them with care and opportunities will follow by themselves.",
  5: "People born on Thursday have Jupiter as their birth planet, so they are principled, eager to learn and trustworthy. People often come to you for advice. Teaching or passing on what you know makes your chart shine brighter.",
  6: "People born on Friday have Venus as their birth planet, so they love beauty, pleasure and good relationships. You make the atmosphere around you pleasant, and have an artistic or commercial sense that can grow into income.",
  7: "People born on Saturday have Saturn as their birth planet, so they are steady, patient and think before they speak. You may be slow to get close to people, but your relationships last. Your kind of success grows more solid with time.",
  8: "People born on Wednesday night have Rahu as their birth planet, so they are bold, willing to take risks, and understand sides of the world many people never see. You are a survivor with many allies. Choosing friends who lead you towards the light can change your whole life.",
};

export const ELEMENT_TEXT: Record<ElementId, { nature: string; balance: string }> = {
  fire: {
    nature:
      "Fire brings initiative, enthusiasm and the courage to express yourself. You are warm and can light a spark in others, but a fire that never rests burns its owner.",
    balance: "Balance it with water and coolness: swim, walk near water, rest your eyes in a pale room, and pause before big decisions.",
  },
  earth: {
    nature:
      "Earth brings stability, patience and realism. You build things that last and that people can depend on, but soil packed too tight makes it hard for anything new to grow.",
    balance: "Balance it with movement and novelty: change your walking route, try an activity you are not good at, and open a window to the morning breeze.",
  },
  air: {
    nature:
      "Air brings agile thinking, communication and openness. You are good at connecting people with ideas, but a wind that never stops tires the mind without you noticing.",
    balance: "Balance it with things that hold your attention in one place: gardening, cooking, walking barefoot on grass, and a set time to switch off screens before bed.",
  },
  water: {
    nature:
      "Water brings empathy, depth and accurate instincts. You can heal people by listening, but water that takes in every stream can turn cloudy.",
    balance: "Balance it with warmth and light: gentle morning sun, exercise that makes you sweat, and saying how you feel before it builds up.",
  },
};

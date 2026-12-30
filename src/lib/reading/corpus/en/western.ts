import type { ElementId } from "@/lib/astrology";

export interface WesternSignText {
  epithet: string;
  definition: string;
  essence: string;
  growth: string;
  strengths: string[];
  cautions: string[];
  finance: string;
  love: string;
  health: string;
  family: string;
}

export const WESTERN_SUN: readonly WesternSignText[] = [
  {
    epithet: "The Pioneer",
    definition: "Acts before anyone else, with strong starting energy and a love of challenges that show quick results",
    essence:
      "Aries is the first sign of the cycle. Its identity lies in action and the courage to face things head-on. You are often the one starting a project while others are still thinking it through.",
    growth:
      "Your growth is in learning to let an idea ripen before acting. Practising listening will take your energy further than before.",
    strengths: ["Bold enough to go first", "High energy that handles pressure well", "Direct, with a clear view of the goal"],
    cautions: ["Misses important details when impatient", "Wants to win so much that other views go unheard"],
    finance:
      "Your money moves fast when you take action. You suit income from projects with a clear start and quickly visible returns.",
    love: "In love you often make the first move. You want a partner who gives you space and can still challenge you. Watch for deciding too quickly.",
    health:
      "Take care of the head, the face, and stress that builds up from rushing. Rest at regular times so your energy does not run out early.",
    family:
      "In the family you are often the leader and protector. Let the people at home share in decisions too.",
  },
  {
    epithet: "The Builder of Stability",
    definition: "Steady and patient, appreciates beauty and tangible things, and is dependable once committed",
    essence:
      "Taurus gives a firm and patient identity. You love peace, good food and things made by hand. What you choose tends to last a long time.",
    growth:
      "Your growth comes from adapting when the world changes. Try welcoming new ideas without giving up what makes you secure.",
    strengths: ["Patient and stable", "Loyal to commitments", "Knows the value of good things"],
    cautions: ["Stubborn when feeling forced", "Holds on to the familiar too long to risk change"],
    finance:
      "You are good at building up and keeping wealth. Long-term investment in tangible things, such as land or property, suits your nature.",
    love: "Your love is deep and steady, and needs warmth that grows gradually. Showing love through touch and time given to each other means a lot.",
    health:
      "Take care of the throat, voice and digestion. Eating fast or at irregular times tends to leave you uncomfortable.",
    family:
      "Home is an important refuge for you. You care for your family consistently, and may need to learn to state your own needs sometimes.",
  },
  {
    epithet: "The Storyteller",
    definition: "Thoughtful, talkative, quick to learn, and able to adapt to many roles",
    essence:
      "Gemini gives a quick and curious identity. You enjoy communicating and connecting people with different ideas. Interests that change quickly are your gift.",
    growth:
      "Your growth is in choosing depth over breadth. When you take one thing all the way, you will see deeper results than when your energy goes in many directions.",
    strengths: ["Communicates well and gets along easily", "Learns and adapts quickly", "Thinks from several angles"],
    cautions: ["Changes interests so often that work stays unfinished", "Talks too fast for others to keep up"],
    finance:
      "Your income comes from ideas and communication, such as writing, teaching, sales or content. Watch for mood spending when bored or stressed.",
    love: "You love meaningful talk and shared fun. A partner who makes you laugh and can discuss anything attracts you strongly.",
    health:
      "The nerves, lungs and shoulders tend to take the stress of constant thinking. Breaks from screens and deep breathing help a lot.",
    family:
      "You tell the stories and keep up the mood at home, but may avoid heavy conversations by changing the subject.",
  },
  {
    epithet: "The Nurturer",
    definition: "Gentle and caring, a keeper of memories and people, emotionally steady in a safe place",
    essence:
      "Cancer gives a sensitive and deep identity. You pick up the emotions around you quickly and are a comfort to many people.",
    growth:
      "Your growth is in caring for yourself as much as you care for others. Emotional boundaries keep other people's feelings from draining you.",
    strengths: ["Gentle and understanding", "Loyal with deep attachments", "Can create a warm home"],
    cautions: ["Sensitive to small remarks for too long", "Holds feelings in until they burst out later"],
    finance:
      "You have an instinct for saving and building security. An emergency fund puts you at ease, and money connected with home and family means a lot to you.",
    love: "You love by caring and creating comfort. You want a partner who shows love clearly and stays beside you on your weak days.",
    health:
      "The stomach, chest and emotions are often linked. When you are stressed or sad, the body tends to signal through eating and sleeping.",
    family:
      "Family is the heart of your life. You are both the carer and the keeper of everyone's memories. Watch for managing other people's lives too much.",
  },
  {
    epithet: "The One Who Shines",
    definition: "Confident and generous, inspires others, and loves to be recognised",
    essence:
      "Leo gives an energetic and warm identity. You want what you do to have meaning and be valued. Given a chance to express yourself, you shine fully.",
    growth:
      "Your growth is in honouring others as much as you want to be honoured. Listening and giving credit make your leadership more secure.",
    strengths: ["Confident and charming", "Generous without holding back", "Expressive, sees the big picture"],
    cautions: ["Needs praise so much that it becomes a weak point", "Stubborn when feeling unimportant"],
    finance:
      "You use money to create an image and good experiences. Income often comes from being yourself, such as presenting, entertainment or leading a team. Watch for overspending to keep up appearances.",
    love: "You love wholeheartedly and show warmth openly. You want a partner who admires you sincerely and does not compete for your light.",
    health:
      "The heart, back and circulation deserve attention. Enough rest and exercise you enjoy will protect your energy.",
    family:
      "You are the centre that gives warmth and pride at home. Wanting to lead in everything can sometimes tire the people around you.",
  },
  {
    epithet: "The Craftsperson",
    definition: "Careful and precise, attentive to detail and always improving",
    essence:
      "Virgo gives an orderly, observant identity that wants to make everything better. You see what others miss and often solve problems quietly.",
    growth:
      "Your growth is in accepting that perfection does not exist. Forgiving yourself and others will let you enjoy life more.",
    strengths: ["Careful and thorough", "Hardworking and highly responsible", "Good at analysis and deep learning"],
    cautions: ["Criticises self and others too heavily", "Worries over details too much to begin"],
    finance:
      "You are good at planning and budgeting. The thing to watch is being so strict that life gets no rewards. A budget for small pleasures helps the balance.",
    love: "You show love by taking care and noticing details. You want a partner who is honest in thought and deed, and with whom imperfection is accepted both ways.",
    health:
      "Digestion and the gut react to stress. Regular meals and fewer looping thoughts before bed help the body a great deal.",
    family:
      "You look after home and family with care, but others may sometimes feel picked on. Praise and acknowledging what is good create a warmer mood.",
  },
  {
    epithet: "The Maker of Balance",
    definition: "Charming and fair, a lover of harmony and beauty",
    essence:
      "Libra gives an identity that seeks balance. You love fairness and always see both sides. Your charm comes from listening, which makes people feel accepted.",
    growth:
      "Your growth is in deciding for yourself without waiting for everyone to be pleased. Sometimes a brave choice is needed more than a middle point.",
    strengths: ["Fair and reasonable", "Sociable and a good negotiator", "Good taste and a love of beauty"],
    cautions: ["Cannot choose when there are many options", "Gives in out of politeness when unwilling"],
    finance:
      "You suit income from cooperation, partnership, or work in beauty and design. Watch for spending to please others.",
    love: "You value harmony and having a true companion. You want love that is balanced and respectful on both sides. Watch for giving up your needs to keep the peace.",
    health:
      "Look after the kidneys, skin and the body's balance. Stress from conflict tends to show in the skin and in sleep.",
    family:
      "You are a good peacemaker in the family, but should learn to say what bothers you so that relationships go deeper than simple calm.",
  },
  {
    epithet: "The Investigator",
    definition: "Determined and deep, holds many feelings inside, and has the power to transform",
    essence:
      "Scorpio gives an intense identity that sees beneath the surface. You are not afraid of deep feeling and have the power to turn something bad into something strong.",
    growth:
      "Your growth is in trusting others little by little. Opening part of your heart without fear of betrayal makes relationships deeper and warmer.",
    strengths: ["Determined and resilient under pressure", "Observant with a deep understanding of people", "Loyal and serious about goals"],
    cautions: ["Possessive and suspicious when insecure", "Remembers hurt too long"],
    finance:
      "You are good at analysis, long-term investment and work that needs in-depth information. Watch for emotional decisions after a loss.",
    love: "Your love is intense and very serious. You need real trust and constant honesty. Saying your feelings directly helps your partner understand you.",
    health:
      "The excretory system and emotional energy are linked. Built-up anger or suppressed feelings need a suitable outlet.",
    family:
      "You are loyal to family and always ready to protect them, but mistrust can sometimes make people feel they cannot reach you.",
  },
  {
    epithet: "The Seeker",
    definition: "Sees the world broadly and loves travel, learning and freedom",
    essence:
      "Sagittarius gives a cheerful identity that wants to know the truth of the world. You believe in trying and in learning from experience, and your mind always needs wide spaces.",
    growth:
      "Your growth is in learning to stay with the details of daily life. Freedom with roots will take you further and last longer.",
    strengths: ["Optimistic and broad-minded", "Honest, speaks the truth", "Loves learning and adventure"],
    cautions: ["Bluntness that sometimes hurts", "Promises more than there is strength for"],
    finance:
      "You see opportunity far away. Income from travel, teaching, education or international business suits you. Watch for spending on dreams without checking the budget.",
    love: "You look for a partner who grows with you and gives freedom both ways. Your love is sincere but needs space, and feeling controlled makes you pull back.",
    health:
      "Keep the hips, liver and legs moving in a balanced way. Too much travel or exercise without rest can tire the body.",
    family:
      "You give your family freedom and encouragement, but may be missing from the place where someone is waiting for you. Sitting down to talk for longer strengthens the bond.",
  },
  {
    epithet: "The Foundation Builder",
    definition: "Disciplined, ambitious, patient and responsible",
    essence:
      "Capricorn gives a serious identity set on long-term goals. You know that success takes time, and others can always rely on you.",
    growth:
      "Your growth is in allowing yourself to rest and be proud of the way you have come. Real success includes happiness along the road.",
    strengths: ["Disciplined and very patient", "Responsible and trustworthy", "Plans well for the long term"],
    cautions: ["Works hard enough to forget rest and feelings", "Mistakes gentleness for weakness"],
    finance:
      "You build wealth through gradual planning. Clearly structured work and long-term investment suit you, and systematic saving strengthens the base.",
    love: "You show love through stability and action. You want a partner who is serious about the future and understands your full schedule. Saying how you feel more often makes things warmer.",
    health:
      "Take care of bones, knees and teeth. Work stress tends to build up as long-lasting aches.",
    family:
      "You are the pillar everyone in the family relies on, but may need to learn to talk about feelings more than duties.",
  },
  {
    epithet: "The One Who Looks Ahead",
    definition: "Independent and unconventional, devoted to equality and the common good",
    essence:
      "Aquarius gives an unusual, self-directed identity. You are interested in the future, technology and society, and often see new paths no one has tried.",
    growth:
      "Your growth is in connecting with feelings and the people close to you as well. Big ideas gain power when human warmth supports them.",
    strengths: ["Creative and original", "Friendly and respectful of differences", "Sees the big picture well"],
    cautions: ["Emotionally distant when stressed", "Resists unreasonable rules to the point of refusing compromise"],
    finance:
      "You suit income from innovation, technology or ventures that help many people. When investing in something new, set clear limits on risk and do not put everything into one idea.",
    love: "You need a partner who is a friend in thought and gives freedom both ways. Your love comes as deep friendship. Watch for stepping back when the relationship needs tenderness.",
    health:
      "Look after circulation, the ankles and the nervous system. Irregular sleep and long hours at a screen can tire the body.",
    family:
      "You give people at home freedom and respect their decisions. You may need to learn to be close without needing a reason.",
  },
  {
    epithet: "The One Who Absorbs Feeling",
    definition: "Gentle and creative, senses feelings deeply, and is full of imagination",
    essence:
      "Pisces gives a delicate identity full of imagination. You know the world through feeling and often understand others' suffering deeply.",
    growth:
      "Your growth is in building clear boundaries and anchors. With structure to support it, your gentleness and artistry can fully emerge.",
    strengths: ["Compassionate and deeply understanding", "Creative and imaginative", "Flexible and adaptable"],
    cautions: ["Avoids problems by dreaming or escaping into a private world", "Takes on too much of other people's pain"],
    finance:
      "Your income often comes from art, caring for others, or work that uses feeling. Watch for lending or giving on emotion, and keep budgets clearly separate.",
    love: "You love with your whole heart and are always gentle. You want a partner who understands your sensitivity and does not leave you carrying their feelings alone.",
    health:
      "Take care of the feet, immunity and sleep. Emotional stress tends to show as tiredness you cannot explain.",
    family:
      "You are gentle and open to everyone at home. Taking others' pain onto yourself can sometimes wear you out.",
  },
];

export const WESTERN_MOON: readonly string[] = [
  "Your heart reacts fast and wants answers at once. Moving your body or doing something calms you more than sitting and thinking.",
  "Your heart is calm when life is stable and routine. Good food, a comfortable home and people you trust recharge you.",
  "Your heart unwinds through talking and writing. Telling someone the story often makes a heavy matter half as heavy.",
  "Your heart needs safety and warm attachment. Home and close people are your most important place to recharge.",
  "Your heart needs recognition and a sense of worth. Doing what brings joy to you and those around you makes you feel complete.",
  "Your heart is calm when things around you are in order. Work with clear results eases the worry you tend to carry.",
  "Your heart needs balance and harmony with others. Having someone to talk to as an equal helps you relax.",
  "Your heart is deep and holds many feelings. Truth and solid trust give you the courage to open up.",
  "Your heart needs freedom and a meaning larger than yourself. Going somewhere new or learning something new lightens your mind.",
  "Your heart is calm when you know you have done what needed doing. Stability built with your own hands is your real source of comfort.",
  "Your heart needs space to think and friends who understand your individuality. Working for the common good makes you feel alive.",
  "Your heart needs peace and imagination. Time with art, music or nature helps heal heavy feelings.",
];

export const WESTERN_RISING: readonly string[] = [
  "People see you as confident, direct and ready to start something new before anyone else.",
  "People see you as polite, calm and trustworthy. Your calm is a charm that draws others easily.",
  "People see you as bright, fun to talk to and approachable.",
  "People see you as gentle and friendly, someone who makes them feel safe.",
  "People see you as charming, striking and warm, with a clear personality.",
  "People see you as neat, careful and credible.",
  "People see you as polite, tasteful and easy to get along with.",
  "People see you as deep and intriguing, with a pull that is hard to explain.",
  "People see you as cheerful, open and adventurous.",
  "People see you as serious, reliable and mature.",
  "People see you as original, clever and friendly to everyone.",
  "People see you as gentle, dreamy and quick to understand others.",
];

export interface WesternElementText {
  nature: string;
  balance: string;
  finance: string;
  love: string;
  health: string;
  family: string;
}

export const WESTERN_ELEMENT: Record<ElementId, WesternElementText> = {
  fire: {
    nature: "Fire brings energy, courage and inspiration. When fire is strong, you feel most alive when taking action.",
    balance: "Fire in your chart helps you move quickly. Finding moments of stillness lets that fire warm rather than burn.",
    finance:
      "Your finances are tied to action and the courage to decide. Always set aside money for what matters first, so high energy does not turn into impulse spending.",
    love: "Your love has fire and excitement. You want a partner who gives you room to grow and is still fun to be with.",
    health: "Fire relates to body heat and the stress of hard work. Rest and enough water are important.",
    family:
      "At home you are the force that gets everyone moving. Speaking more slowly and listening first will sometimes make relationships smoother.",
  },
  earth: {
    nature: "Earth brings stability, patience and the making of tangible things. You are trusted because you finish what you start.",
    balance: "Earth in your chart helps you stay steady, but welcome new ideas and experiences sometimes so that stability does not become attachment.",
    finance:
      "You are good at accumulating and investing for the long term. Watch for holding so tightly to safety that you miss good chances.",
    love: "Your love shows through care and consistency. You want a partner who offers stability and real time together.",
    health: "Earth relates to the body's structure, bones and digestion. Keep movement and meals regular.",
    family:
      "You are the pillar who looks after home seriously. Being flexible about change at home will sometimes put everyone more at ease.",
  },
  air: {
    nature: "Air brings thought, communication and connection. You quickly see how things relate to each other.",
    balance: "Air in your chart helps you think broadly, but connect ideas with feeling and action so that they become real results.",
    finance:
      "Your income often comes from ideas and communication. Watch for spending that follows fast-changing thoughts and passing interests.",
    love: "Your love grows through conversation and mental understanding. You want a partner you never tire of talking to, who leaves room for your ideas.",
    health: "Air relates to the nerves, breathing and sleep. Constant thinking can tire the body, so take a break from thought every day.",
    family:
      "You bring conversation and fun into the home. Sometimes open up to emotions heavier than a debate by reason.",
  },
  water: {
    nature: "Water brings deep feeling, instinct and attachment. You pick up people's emotions and the atmosphere very quickly.",
    balance: "Water in your chart brings depth and instinct. Structure and reason help balance it so that feelings do not flood you.",
    finance:
      "You have good instincts about money, but watch for deciding on emotion or giving without thinking. Keep daily money and savings clearly separate.",
    love: "Your love is deep and wholehearted. You want a partner who understands feelings and gives steady warmth.",
    health: "Water relates to emotions and digestion. When you are stressed or sad, the body often responds through eating and sleeping first.",
    family:
      "Home is an important refuge for you. You care for your family gently, and should care for yourself no less.",
  },
};

export const WESTERN_HEALTH_NOTE: string =
  "The body areas mentioned here reflect astrological belief, not a medical diagnosis. If you have symptoms that worry you, please see a doctor.";

export const WESTERN_CYCLES = {
  jupiter: {
    title: "Jupiter Return",
    text: "About every 12 years Jupiter comes back to where it was when you were born. This time often brings chances to expand, learn or receive support. Choose opportunities that grow from firm roots.",
  },
  saturn: {
    title: "Saturn Return",
    text: "Around ages 28–30 and 57–60 Saturn comes back to its original place. Life reviews your responsibilities, goals and what you hold on to. The usual result is a stronger structure for life.",
  },
  uranus: {
    title: "Uranus Opposition",
    text: "Around ages 40–42 Uranus stands opposite its place at your birth. Many people change direction, question their old life, and want freedom or new meaning.",
  },
};

export const WESTERN_STAGES: readonly { from: number; to: number; label: string; text: string }[] = [
  {
    from: 0,
    to: 12,
    label: "Laying foundations",
    text: "Basic personality and interests gradually appear. Doing what you like and being accepted build long-term confidence.",
  },
  {
    from: 12,
    to: 29,
    label: "Finding yourself",
    text: "A time to start choosing a path and trying out dreams. Relationships and learning from mistakes help you understand yourself.",
  },
  {
    from: 29,
    to: 42,
    label: "Building life's structure",
    text: "Work, love and family begin to take shape. Steady action is the key.",
  },
  {
    from: 42,
    to: 58,
    label: "A change of perspective",
    text: "You begin to look for meaning deeper than outward success. Passing experience to the next generation matters more.",
  },
  {
    from: 58,
    to: 200,
    label: "Passing on and going deeper",
    text: "Peace, understanding and meaningful relationships are worth more than anything else.",
  },
];

import {
  ActiveStorylet,
  CustomModStorylet,
  GameState,
  LifeStage,
  NpcCharacter,
  StoryletDefinition,
} from '../types/game';
import { pickRandom } from './prng';

export function getLifeStage(age: number): LifeStage {
  if (age < 5) return 'infancy';
  if (age < 12) return 'childhood';
  if (age < 18) return 'adolescence';
  if (age < 30) return 'young_adulthood';
  if (age < 50) return 'adulthood';
  if (age < 65) return 'middle_age';
  return 'elder';
}

export const CORE_STORYLETS: StoryletDefinition[] = [
  // === INFANCY & TODDLERHOOD (AGES 1–5) ===
  {
    id: 'evt_toddler_pediatrician',
    lifeStages: ['infancy'],
    cooldownYears: 3,
    weight: 85,
    categoryTag: 'Early Childhood · Clinic',
    preconditions: { minAge: 1, maxAge: 4 },
    title: 'Pediatrician Booster Visit',
    body: 'The nurse swabs your arm with cold rubbing alcohol and holds up a shiny syringe. Your parent promises ice cream afterward.',
    choices: [
      {
        id: 'take_bravely',
        label: 'Hold still and take the shot bravely',
        effectsSummary: '+4 Health · +3 Charisma · Sticker reward',
        apply: () => ({
          logText: 'You barely flinched during the booster shot and earned two dinosaur stickers.',
          statChanges: { health: 4, charisma: 3, happiness: 3 },
        }),
      },
      {
        id: 'wail_loudly',
        label: 'Scream until the whole waiting room hears',
        effectsSummary: '+3 Health · -2 Happiness · Extra lollipop',
        apply: () => ({
          logText: 'Your lungs rattled the clinic windows, though the nurse handed over an extra cherry lollipop.',
          statChanges: { health: 3, happiness: -2 },
        }),
      },
      {
        id: 'bite_nurse',
        label: 'Try to chomp the nurse’s thumb',
        effectsSummary: '-4 Karma · Parent embarrassment',
        apply: () => ({
          logText: 'You latched onto the nurse’s gloved thumb before your parent gently pried you loose.',
          statChanges: { karma: -4, health: 2, happiness: 1 },
        }),
      },
    ],
  },
  {
    id: 'evt_toddler_parents_arguing',
    lifeStages: ['infancy', 'childhood'],
    cooldownYears: 4,
    weight: 75,
    categoryTag: 'Family Life',
    preconditions: { minAge: 2, maxAge: 6 },
    title: 'Whispers Turned Shouts in the Kitchen',
    body: 'Late at night, voices rise downstairs over unpaid bills and schedules. Everyone assumes you are fast asleep.',
    choices: [
      {
        id: 'ask_why',
        label: 'Walk downstairs and ask if everything is okay',
        effectsSummary: '+4 Charisma · +3 Karma · -2 Mental Health',
        apply: () => ({
          logText: 'The argument stopped immediately when you walked in in your pajamas. Both parents hugged you goodnight.',
          statChanges: { charisma: 4, karma: 3, mentalHealth: -2 },
        }),
      },
      {
        id: 'hide_closet',
        label: 'Pull blankets over your head in the closet',
        effectsSummary: '-4 Mental Health · +2 Smarts',
        apply: () => ({
          logText: 'You built a quiet blanket cave until the house fell silent again.',
          statChanges: { mentalHealth: -4, happiness: -3, smarts: 2 },
        }),
      },
      {
        id: 'stack_blocks',
        label: 'Ignore the noise and keep stacking blocks',
        effectsSummary: '+3 Smarts · Calm focus',
        apply: () => ({
          logText: 'You focused on building the tallest wooden tower in the nursery.',
          statChanges: { smarts: 3, happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_toddler_mystery_object',
    lifeStages: ['infancy'],
    cooldownYears: 3,
    weight: 80,
    categoryTag: 'Toddler Curiosity',
    preconditions: { minAge: 1, maxAge: 4 },
    title: 'Something Shiny on the Carpet',
    body: 'While crawling near the coffee table, you spot a bright copper button glinting between the couch cushions.',
    choices: [
      {
        id: 'hand_to_parent',
        label: 'Waddle over and drop it in your parent’s hand',
        effectsSummary: '+4 Smarts · +4 Karma · Safe choice',
        apply: () => ({
          logText: 'Your parent gasped with relief and praised you with a fistful of berry puffs.',
          statChanges: { smarts: 4, karma: 4, happiness: 4 },
        }),
      },
      {
        id: 'roll_under_sofa',
        label: 'Flick it across the hardwood floor like a puck',
        effectsSummary: '+3 Happiness · +2 Athletics',
        apply: () => ({
          logText: 'You chased the spinning button down the hallway until naptime.',
          statChanges: { happiness: 3 },
          skillGain: { skill: 'athletics', amount: 2 },
        }),
      },
      {
        id: 'swallow_button',
        label: 'Pop it straight into your mouth to taste it',
        riskTag: 'Choking Hazard',
        effectsSummary: '-14 Health · Small ER/Fatal risk',
        apply: () => ({
          logText: 'You swallowed the copper button whole! An urgent trip to the clinic cleared the blockage after a scary afternoon.',
          statChanges: { health: -14, happiness: -10 },
          fatalChance: 0.04,
        }),
      },
    ],
  },
  {
    id: 'evt_toddler_fingerpaint',
    lifeStages: ['infancy', 'childhood'],
    cooldownYears: 3,
    weight: 75,
    categoryTag: 'Home Mischief',
    preconditions: { minAge: 2, maxAge: 5 },
    title: 'Abstract Art on the Living Room Wall',
    body: 'Armed with a washable purple marker, you turned three feet of freshly painted drywall into a dinosaur mural right before Mom walked in.',
    choices: [
      {
        id: 'confess_proudly',
        label: 'Point at the wall and beam with pride',
        effectsSummary: '+4 Karma · +3 Charisma · +3 Writing',
        apply: () => ({
          logText: 'Mom couldn’t even stay mad through your grin, though she taped butcher paper over the hall.',
          statChanges: { karma: 4, charisma: 3, happiness: 3 },
          skillGain: { skill: 'writing', amount: 3 },
        }),
      },
      {
        id: 'blame_dog',
        label: 'Point silently at the family pet',
        effectsSummary: '-5 Karma · +2 Happiness',
        apply: () => ({
          logText: 'Nobody actually believed the pet held a marker with opposable thumbs, yet you dodged timeout.',
          statChanges: { karma: -5, happiness: 2 },
        }),
      },
      {
        id: 'scrub_wall',
        label: 'Grab a wet paper towel and scrub frantically',
        effectsSummary: '+2 Smarts · Messy smudge',
        apply: () => ({
          logText: 'Scrubbing turned the dinosaur into a giant purple cloud, though your effort earned a pat on the back.',
          statChanges: { smarts: 2, mentalHealth: 1 },
        }),
      },
    ],
  },

  // === CHILDHOOD (AGES 5–12) ===
  {
    id: 'evt_childhood_bully_lunch',
    lifeStages: ['childhood', 'adolescence'],
    cooldownYears: 99,
    weight: 70,
    categoryTag: 'Schoolyard Choice',
    preconditions: { minAge: 7, maxAge: 14, flagsNone: ['bullied_classmate_youth', 'defended_classmate_youth'] },
    title: 'Playground Crossroads',
    body: 'During recess, a nervous classmate drops their backpack and lunch money spills near your sneakers.',
    choices: [
      {
        id: 'steal_money',
        label: 'Pocket the lunch money and laugh',
        effectsSummary: '+$15 · -12 Karma · Sets future callback',
        apply: () => ({
          logText: 'You pocketed their lunch money while others watched. They never forgot your face.',
          cashChange: 15,
          statChanges: { karma: -12, happiness: 3 },
          addFlags: ['bullied_classmate_youth'],
        }),
      },
      {
        id: 'help_pick_up',
        label: 'Return every coin and walk with them',
        effectsSummary: '+12 Karma · +5 Charisma · Sets future callback',
        apply: () => ({
          logText: 'You gathered their scattered coins and walked them back inside. They looked genuinely grateful.',
          statChanges: { karma: 12, charisma: 5, happiness: 6 },
          addFlags: ['defended_classmate_youth'],
        }),
      },
      {
        id: 'ignore_walk',
        label: 'Keep walking without getting involved',
        effectsSummary: 'Neutral',
        apply: () => ({
          logText: 'You stepped past the commotion and stayed out of schoolyard politics.',
        }),
      },
    ],
  },
  {
    id: 'evt_childhood_hallway_bully',
    lifeStages: ['childhood', 'adolescence'],
    cooldownYears: 3,
    weight: 85,
    categoryTag: 'Schoolyard Bully',
    preconditions: { minAge: 6, maxAge: 16 },
    title: 'Cornered by a Hallway Bully',
    body: 'A loud older kid shoves your shoulder by the lockers and demands your snacks in front of half the class.',
    choices: [
      {
        id: 'stand_ground',
        label: 'Look them in the eye and stand your ground',
        skillCheck: { stat: 'charisma', threshold: 50 },
        effectsSummary: 'Charisma 50+ · +6 Charisma · +5 Happiness',
        apply: (state) => {
          if (state.stats.charisma >= 50 || state.skills.martial_arts >= 25) {
            return {
              logText: 'Your calm voice made the bully look foolish in front of everyone. They backed down.',
              statChanges: { charisma: 6, happiness: 5, mentalHealth: 4 },
            };
          }
          return {
            logText: 'They shoved you into the lockers anyway, leaving a bruised elbow.',
            statChanges: { health: -6, happiness: -5, mentalHealth: -4 },
          };
        },
      },
      {
        id: 'tell_teacher',
        label: 'Report the incident to the nearest teacher',
        effectsSummary: '+4 Karma · Safe resolution',
        apply: () => ({
          logText: 'The hall monitor intervened immediately and assigned the bully detention.',
          statChanges: { karma: 4, mentalHealth: 2 },
        }),
      },
      {
        id: 'ignore_bully',
        label: 'Say nothing and walk straight to class',
        effectsSummary: '-3 Happiness · Avoids fight',
        apply: () => ({
          logText: 'You swallowed your pride and avoided a suspension.',
          statChanges: { happiness: -3, mentalHealth: -2 },
        }),
      },
      {
        id: 'throw_punch',
        label: 'Swing first and fight back',
        riskTag: 'Injury / Detention Risk',
        effectsSummary: '+6 Athletics · Fight outcome',
        apply: (state, rng) => {
          if (state.skills.athletics >= 30 || rng() > 0.45) {
            return {
              logText: 'A quick hook knocked the wind out of the bully! Both of you got detention, though nobody tested you again.',
              statChanges: { happiness: 6, karma: -4, health: -4 },
              skillGain: { skill: 'athletics', amount: 6 },
            };
          }
          return {
            logText: 'You took a hard shove to the ribs before teachers broke up the scuffle.',
            statChanges: { health: -14, happiness: -8, karma: -3 },
            skillGain: { skill: 'athletics', amount: 3 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_childhood_stray_puppy',
    lifeStages: ['childhood'],
    cooldownYears: 5,
    weight: 70,
    categoryTag: 'Neighborhood Encounter',
    preconditions: { minAge: 5, maxAge: 12 },
    title: 'Shivering Stray Behind the Bus Stop',
    body: 'A muddy terrier puppy with no collar trots up beside your sneakers and wags its tail hopefully in the rain.',
    choices: [
      {
        id: 'sneak_home',
        label: 'Wrap it in your jacket and bring it home',
        effectsSummary: '+8 Karma · +10 Happiness · -2 Parental patience',
        apply: () => ({
          logText: 'Your parents groaned when they saw muddy pawprints, then melted and helped locate the shelter.',
          statChanges: { karma: 8, happiness: 10 },
        }),
      },
      {
        id: 'share_lunch',
        label: 'Share your turkey sandwich and alert an adult',
        effectsSummary: '+6 Karma · +5 Happiness',
        apply: () => ({
          logText: 'The pup devoured your sandwich before a crossing guard safely took it to local rescue.',
          statChanges: { karma: 6, happiness: 5 },
        }),
      },
      {
        id: 'walk_past_dog',
        label: 'Keep walking straight home',
        effectsSummary: '-3 Happiness',
        apply: () => ({
          logText: 'You hurried home out of the rain, glancing back once down the block.',
          statChanges: { happiness: -3 },
        }),
      },
    ],
  },
  {
    id: 'evt_childhood_pop_quiz',
    lifeStages: ['childhood'],
    cooldownYears: 3,
    weight: 75,
    categoryTag: 'Classroom Choice',
    preconditions: { minAge: 7, maxAge: 12, requireEnrolled: true },
    title: 'Surprise Multiplication Pop Quiz',
    body: 'Your teacher flips the board around for a graded pop quiz. Your desk neighbor angled their paper right toward your view.',
    choices: [
      {
        id: 'honest_effort',
        label: 'Cover your eyes and solve every problem yourself',
        effectsSummary: '+5 Smarts · +4 Karma',
        apply: () => ({
          logText: 'Working through the tough problems sharpened your focus and earned clean marks.',
          statChanges: { smarts: 5, karma: 4, happiness: 3 },
        }),
      },
      {
        id: 'peek_neighbor',
        label: 'Peek at your neighbor’s answers on the tough row',
        riskTag: 'Detention Risk',
        effectsSummary: '-6 Karma · Grade risk',
        apply: (_state, rng) => {
          if (rng() < 0.4) {
            return {
              logText: 'The teacher caught your eyes wandering and tore up your quiz in front of the row!',
              statChanges: { karma: -8, happiness: -8, mentalHealth: -5 },
            };
          }
          return {
            logText: 'You copied three answers cleanly and slipped the sheet into the turn-in tray.',
            statChanges: { karma: -5, happiness: 3 },
          };
        },
      },
      {
        id: 'wild_guess',
        label: 'Guess playfully and finish early',
        effectsSummary: '+2 Mental Health · Unpredictable score',
        apply: () => ({
          logText: 'You finished in four minutes flat and doodled rockets on the back.',
          statChanges: { mentalHealth: 2, happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_childhood_found_wallet',
    lifeStages: ['childhood', 'adolescence'],
    cooldownYears: 5,
    weight: 65,
    categoryTag: 'Moral Choice',
    preconditions: { minAge: 6, maxAge: 14 },
    title: 'Dropped Wallet by the Vending Machine',
    body: 'Sitting beside the bike racks is a cracked leather wallet stuffed with $45 cash and an ID badge.',
    choices: [
      {
        id: 'turn_in_wallet',
        label: 'Hand it untouched to the front office',
        effectsSummary: '+10 Karma · +$10 Reward',
        apply: () => ({
          logText: 'The grateful owner left a $10 thank-you note and told the principal how honest you were.',
          cashChange: 10,
          statChanges: { karma: 10, happiness: 7 },
        }),
      },
      {
        id: 'pocket_cash',
        label: 'Take the $45 cash and toss the wallet in the bin',
        effectsSummary: '+$45 · -10 Karma',
        apply: () => ({
          logText: 'Forty-five dollars felt like a fortune in quarters and bills, even with a twinge of guilt.',
          cashChange: 45,
          statChanges: { karma: -10, happiness: 3 },
        }),
      },
      {
        id: 'leave_wallet',
        label: 'Leave it sitting where the owner can spot it',
        effectsSummary: 'Neutral',
        apply: () => ({
          logText: 'You figured someone would backtrack for it within five minutes.',
        }),
      },
    ],
  },
  {
    id: 'evt_childhood_principals_office',
    lifeStages: ['childhood', 'adolescence'],
    cooldownYears: 4,
    weight: 65,
    categoryTag: 'Principal’s Office',
    preconditions: { minAge: 7, maxAge: 17, requireEnrolled: true },
    title: 'Summoned to the Principal’s Office',
    body: 'After someone triggered a stink prank near the gym lockers, witnesses mistakenly named you at the door.',
    choices: [
      {
        id: 'explain_calmly',
        label: 'Explain calmly where you were and ask to check attendance',
        skillCheck: { stat: 'charisma', threshold: 52 },
        effectsSummary: 'Charisma 52+ · Cleared cleanly',
        apply: (state) => {
          if (state.stats.charisma >= 52 || state.stats.smarts >= 55) {
            return {
              logText: 'The principal verified your alibi with your math teacher and apologized for the mix-up.',
              statChanges: { charisma: 4, mentalHealth: 3 },
            };
          }
          return {
            logText: 'Nobody vouched for you cleanly, so you served two afternoons of quiet study detention.',
            statChanges: { happiness: -5, mentalHealth: -3 },
          };
        },
      },
      {
        id: 'take_blame_friends',
        label: 'Stay silent to protect whoever actually did it',
        effectsSummary: '+4 Charisma · -4 Karma · Detention',
        apply: () => ({
          logText: 'Taking the fall earned quiet nods from the upperclassmen, even if lunch detention dragged.',
          statChanges: { charisma: 4, happiness: -4 },
        }),
      },
      {
        id: 'apologize_fast',
        label: 'Apologize politely just to leave early',
        effectsSummary: '+2 Karma · Short warning',
        apply: () => ({
          logText: 'You got off with a stern lecture and made it back before final bell.',
          statChanges: { karma: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_school_science_olympiad',
    lifeStages: ['childhood', 'adolescence'],
    cooldownYears: 4,
    weight: 55,
    categoryTag: 'STEM Competition',
    preconditions: { minAge: 10, maxAge: 17, requireEnrolled: true },
    title: 'Regional Science & Coding Olympiad',
    body: 'Your school needs a lead presenter for the regional STEM tournament. Judges award university-track honors to top finishers.',
    choices: [
      {
        id: 'build_honest',
        label: 'Build an original robotics prototype yourself',
        skillCheck: { stat: 'smarts', threshold: 62 },
        effectsSummary: 'Smarts 62+ · +8 Coding · Scholarship boost',
        apply: (state) => {
          if (state.stats.smarts >= 62 || state.skills.coding >= 25) {
            return {
              logText: 'Your prototype stunned the judges and won First Place! College scouts took note.',
              statChanges: { smarts: 7, happiness: 12, fame: 4 },
              skillGain: { skill: 'coding', amount: 10 },
              addFlags: ['olympiad_winner'],
            };
          }
          return {
            logText: 'The servo jammed mid-demo, but you learned a ton from debugging under pressure.',
            statChanges: { smarts: 4, mentalHealth: -3 },
            skillGain: { skill: 'coding', amount: 5 },
          };
        },
      },
      {
        id: 'use_ai_cheat',
        label: 'Generate the entire project with an AI model overnight',
        aiAssistOption: true,
        riskTag: 'Plagiarism Risk',
        effectsSummary: 'Fast win or Expulsion/Detention',
        apply: (state, rng) => {
          if (rng() < 0.35 && state.skills.prompting < 35) {
            return {
              logText: 'A judge spotted hallucinated citations in your slides. You were disqualified and given detention.',
              statChanges: { karma: -10, happiness: -12, smarts: -2 },
              addFlags: ['caught_ai_cheating'],
            };
          }
          return {
            logText: 'Your polished AI-assisted presentation swept second place without anyone noticing.',
            statChanges: { happiness: 6, karma: -4 },
            skillGain: { skill: 'prompting', amount: 8 },
          };
        },
      },
    ],
  },

  // === ADOLESCENCE (AGES 13–17) ===
  {
    id: 'evt_teen_house_party',
    lifeStages: ['adolescence'],
    cooldownYears: 3,
    weight: 80,
    categoryTag: 'Teen Social Life',
    preconditions: { minAge: 14, maxAge: 17 },
    title: 'Midnight House Party Dare',
    body: 'Seniors invited you to a packed house party while their parents are out of town. Someone passes you a mystery red cup on the patio.',
    choices: [
      {
        id: 'stay_sober_music',
        label: 'Stick to sparkling soda and hold court by the speakers',
        effectsSummary: '+5 Charisma · +4 Happiness · Zero trouble',
        apply: () => ({
          logText: 'You owned the playlist all night and made sure your friends got home safe.',
          statChanges: { charisma: 5, happiness: 4, karma: 3 },
        }),
      },
      {
        id: 'join_wild_crowd',
        label: 'Down the mystery cup and jump into the pool fully clothed',
        riskTag: 'Health / Trouble Risk',
        effectsSummary: '+6 Happiness or Hangover / Grounded',
        apply: (_state, rng) => {
          if (rng() < 0.45) {
            return {
              logText: 'Police broke up the noise complaint at midnight. You climbed a fence, ruined your sneakers, and woke up bruised.',
              statChanges: { health: -8, mentalHealth: -6, karma: -5 },
            };
          }
          return {
            logText: 'Your cannonball drew roaring cheers before everyone cleared out safely.',
            statChanges: { happiness: 8, charisma: 4, health: -3 },
          };
        },
      },
      {
        id: 'skip_party',
        label: 'Skip the party and finish a personal project at home',
        effectsSummary: '+4 Smarts · +3 Mental Health',
        apply: () => ({
          logText: 'While everyone else nursed Sunday headaches, you slept nine hours and leveled up.',
          statChanges: { smarts: 4, mentalHealth: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_phone_confiscated',
    lifeStages: ['adolescence'],
    cooldownYears: 3,
    weight: 70,
    categoryTag: 'High School Drama',
    preconditions: { minAge: 13, maxAge: 17, requireEnrolled: true },
    title: 'Caught Texting Under the Desk',
    body: 'Your screen lights up right during a quiet history lecture, and the teacher stops mid-sentence holding out an open palm.',
    choices: [
      {
        id: 'hand_over_politely',
        label: 'Power it off and hand it over respectfully',
        effectsSummary: '+3 Karma · Returned after class',
        apply: () => ({
          logText: 'Your calm response defused the moment, and you got your phone back when the bell rang.',
          statChanges: { karma: 3, mentalHealth: 2 },
        }),
      },
      {
        id: 'slip_bag',
        label: 'Smoothly slide a calculator out instead and bluff',
        riskTag: 'Suspension Risk',
        effectsSummary: 'Charisma / Luck bluff',
        apply: (state, rng) => {
          if (state.stats.charisma >= 60 || rng() > 0.5) {
            return {
              logText: 'You held up your graphing calculator with a straight face. Half the class stifled laughs.',
              statChanges: { happiness: 6, charisma: 3 },
            };
          }
          return {
            logText: 'The phone buzzed louder inside your pocket. Confiscated for the whole week!',
            statChanges: { happiness: -7, mentalHealth: -4 },
          };
        },
      },
      {
        id: 'argue_back',
        label: 'Snap back that it was an urgent family message',
        effectsSummary: '-6 Karma · Office referral',
        apply: () => ({
          logText: 'Arguing in front of thirty classmates earned a trip to the dean’s desk.',
          statChanges: { karma: -6, happiness: -5 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_prom_crush',
    lifeStages: ['adolescence'],
    cooldownYears: 4,
    weight: 75,
    categoryTag: 'Teen Romance',
    preconditions: { minAge: 15, maxAge: 17 },
    title: 'Formal Dance Spotlight',
    body: 'Tickets for the big school dance go on sale Friday. Your longtime crush keeps glancing over during lunch.',
    choices: [
      {
        id: 'ask_crush_boldly',
        label: 'Walk over and ask them to the dance face-to-face',
        skillCheck: { stat: 'charisma', threshold: 52 },
        effectsSummary: 'Charisma 52+ · +12 Happiness · +6 Charisma',
        apply: (state) => {
          if (state.stats.charisma >= 52 || state.stats.looks >= 58) {
            return {
              logText: 'They lit up immediately and said yes! It became the highlight of the school year.',
              statChanges: { happiness: 12, charisma: 6, mentalHealth: 5 },
            };
          }
          return {
            logText: 'They politely said they were already going with a group, though respected your nerve.',
            statChanges: { happiness: -4, charisma: 3 },
          };
        },
      },
      {
        id: 'go_with_friends',
        label: 'Roll in with your closest friends instead',
        effectsSummary: '+8 Happiness · +4 Charisma',
        apply: () => ({
          logText: 'No awkward slow-dance pressure—just non-stop laughs and late-night diner fries.',
          statChanges: { happiness: 8, charisma: 4 },
        }),
      },
      {
        id: 'skip_dance',
        label: 'Save your money and skip the formal completely',
        effectsSummary: '+$60 Saved · +3 Mental Health',
        apply: () => ({
          logText: 'You saved your cash and spent Friday night gaming and relaxing.',
          cashChange: 60,
          statChanges: { mentalHealth: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_weekend_hustle',
    lifeStages: ['adolescence'],
    cooldownYears: 3,
    weight: 70,
    categoryTag: 'First Money',
    preconditions: { minAge: 13, maxAge: 17 },
    title: 'Teen Weekend Side Hustle',
    body: 'Summer break is coming up and you want spending cash of your own without begging for every dollar.',
    choices: [
      {
        id: 'tutor_kids',
        label: 'Tutor younger neighborhood kids in math and reading',
        effectsSummary: '+$450 · +5 Smarts · +4 Karma',
        apply: () => ({
          logText: 'Word spread quickly among local parents, and your weekend schedule filled right up.',
          cashChange: 450,
          statChanges: { smarts: 5, karma: 4, happiness: 4 },
        }),
      },
      {
        id: 'flip_collectibles',
        label: 'Buy and flip vintage sneakers and electronics online',
        effectsSummary: '+$750 · +6 Negotiation',
        apply: () => ({
          logText: 'Restoring scuffed drops and reselling them online taught you real margin math.',
          cashChange: 750,
          statChanges: { charisma: 3, happiness: 5 },
          skillGain: { skill: 'negotiation', amount: 6 },
        }),
      },
      {
        id: 'lawn_chores',
        label: 'Mow lawns across three neighborhood cul-de-sacs',
        effectsSummary: '+$380 · +5 Health · +4 Athletics',
        apply: () => ({
          logText: 'Tanned shoulders, fresh-cut grass, and crisp twenties stuffed in your wallet.',
          cashChange: 380,
          statChanges: { health: 5, happiness: 3 },
          skillGain: { skill: 'athletics', amount: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_mall_shoplift',
    lifeStages: ['adolescence'],
    cooldownYears: 5,
    weight: 60,
    categoryTag: 'Peer Pressure · Crime Risk',
    preconditions: { minAge: 13, maxAge: 17 },
    title: 'Mall Escalator Dare',
    body: 'At the mall arcade, reckless acquaintances dare you to slip a $120 designer jacket past the department store sensor.',
    choices: [
      {
        id: 'walk_away_mall',
        label: 'Refuse the dare and walk out empty-handed',
        effectsSummary: '+6 Karma · Clean record',
        apply: () => ({
          logText: 'You told them a jacket isn’t worth a juvenile record and grabbed pretzels instead.',
          statChanges: { karma: 6, mentalHealth: 3 },
        }),
      },
      {
        id: 'slip_jacket',
        label: 'Tuck the jacket into your tote and walk toward the exit',
        riskTag: 'Juvenile Detention Risk',
        effectsSummary: 'Lockpicking/Luck or 1 Yr Juvi',
        apply: (state, rng) => {
          if (rng() < 0.42 && state.skills.lockpicking < 25) {
            return {
              logText: 'Security tags shrieked at the threshold! Loss prevention detained you and a judge handed down 1 year in Juvenile Detention.',
              statChanges: { happiness: -20, karma: -16 },
              prisonYears: 1,
            };
          }
          return {
            logText: 'You slipped past the busy side exit unnoticed and fenced the jacket for $90.',
            cashChange: 90,
            statChanges: { karma: -12, happiness: 4 },
            skillGain: { skill: 'lockpicking', amount: 4 },
          };
        },
      },
    ],
  },

  // === YOUNG ADULTHOOD & ADULTHOOD (AGES 18–59) ===
  {
    id: 'evt_univ_startup_or_degree',
    lifeStages: ['young_adulthood'],
    cooldownYears: 99,
    weight: 65,
    categoryTag: 'Campus Breakthrough',
    preconditions: { minAge: 19, maxAge: 24, requireEnrolled: true },
    title: 'Dorm Room Prototype Goes Viral',
    body: 'A weekend app you coded in your dorm just hit 40,000 signups overnight. An accelerator wants you to drop out for a $150k seed check.',
    trendHook: 'Amplified by Tech & AI Boom',
    choices: [
      {
        id: 'stay_graduate',
        label: 'Decline the accelerator and finish your degree',
        effectsSummary: '+6 Smarts · +4 Mental Health · Keep academic track',
        apply: () => ({
          logText: 'You open-sourced the tool and stayed focused on graduating with honors.',
          statChanges: { smarts: 6, mentalHealth: 4, karma: 4 },
          skillGain: { skill: 'coding', amount: 6 },
        }),
      },
      {
        id: 'take_seed_check',
        label: 'Take the $150k check and drop out to build',
        effectsSummary: '+$150,000 · Drops out · +12 Fame',
        apply: () => ({
          logText: 'You packed your dorm in two suitcases and took the $150,000 seed check to chase hypergrowth!',
          cashChange: 150000,
          statChanges: { happiness: 14, fame: 12, mentalHealth: -8 },
          skillGain: { skill: 'ai_ml', amount: 12 },
          addFlags: ['college_dropout_founder'],
        }),
      },
    ],
  },
  {
    id: 'evt_bully_hiring_manager',
    lifeStages: ['young_adulthood', 'adulthood'],
    cooldownYears: 99,
    weight: 95,
    categoryTag: 'Career Callback',
    preconditions: { flagsAll: ['bullied_classmate_youth'], minAge: 21 },
    title: 'A Familiar Face Across the Desk',
    body: 'You walk into a high-stakes job interview—and freeze. The hiring director is the exact classmate whose lunch money you stole years ago.',
    memoryHook: 'Triggered by childhood bullying flag',
    choices: [
      {
        id: 'apologize',
        label: 'Apologize sincerely before the interview starts',
        skillCheck: { stat: 'charisma', threshold: 60 },
        effectsSummary: 'Charisma 60+ · +10 Karma · +8 Performance',
        apply: (state) => {
          if (state.stats.charisma >= 60) {
            return {
              logText: 'Your sincere apology caught them off guard. Respecting your growth, they offered a strong recommendation.',
              statChanges: { karma: 10, happiness: 8, mentalHealth: 5 },
              removeFlags: ['bullied_classmate_youth'],
              addFlags: ['reconciled_past'],
            };
          }
          return {
            logText: 'Your apology sounded rehearsed. They politely ended the meeting ten minutes early.',
            statChanges: { happiness: -8, mentalHealth: -6 },
          };
        },
      },
      {
        id: 'bluff',
        label: 'Pretend you do not recognize them',
        effectsSummary: '-10 Mental Health · Missed opportunity',
        apply: () => ({
          logText: 'You acted like strangers, but their cold stare made it obvious they remembered every detail.',
          statChanges: { mentalHealth: -10, happiness: -6 },
        }),
      },
    ],
  },
  {
    id: 'evt_defended_classmate_favor',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 99,
    weight: 90,
    categoryTag: 'Lifelong Karma',
    preconditions: { flagsAll: ['defended_classmate_youth'], minAge: 22 },
    title: 'An Unexpected Ally',
    body: 'That quiet kid you stood up for in grade school just sold their software company—and reached out to offer you an early investment tip and mentor intro.',
    memoryHook: 'Triggered by childhood kindness flag',
    choices: [
      {
        id: 'accept_tip',
        label: 'Accept their warm introduction',
        effectsSummary: '+$12,000 · +10 Charisma · +4 Investing',
        apply: () => ({
          logText: 'Goodness compounds across decades. Their angel syndicate tip netted you an immediate windfall.',
          cashChange: 12000,
          statChanges: { happiness: 14, charisma: 10 },
          skillGain: { skill: 'investing', amount: 8 },
          removeFlags: ['defended_classmate_youth'],
          addFlags: ['repaid_kindness'],
        }),
      },
      {
        id: 'just_coffee',
        label: 'Turn down money and just catch up over coffee',
        effectsSummary: '+15 Karma · +12 Happiness',
        apply: () => ({
          logText: 'You spent two hours laughing over old stories—and walked away with a lifelong ally.',
          statChanges: { karma: 15, happiness: 12, mentalHealth: 8 },
          removeFlags: ['defended_classmate_youth'],
        }),
      },
    ],
  },
  {
    id: 'evt_ai_copilot_audit',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 6,
    weight: 60,
    categoryTag: 'Workplace Ethics',
    preconditions: { minAge: 21, careerTracks: ['Corporate', 'Tech & AI', 'Politician'] },
    title: 'The Shadow AI Memo',
    body: 'Management noticed your quarterly output doubled. Your supervisor suspects you are automating confidential reports through unapproved AI tools.',
    trendHook: 'Driven by AI Adoption Wave',
    choices: [
      {
        id: 'demo_workflow',
        label: 'Present your clean AI workflow openly',
        skillCheck: { skill: 'prompting', threshold: 40 },
        effectsSummary: 'Prompting 40+ · +$8,000 Bonus · +8 Charisma',
        apply: (state) => {
          if (state.skills.prompting >= 40 || state.stats.charisma >= 65) {
            return {
              logText: 'Instead of reprimanding you, leadership asked you to train the entire department—with an immediate bonus.',
              cashChange: 8000,
              statChanges: { charisma: 8, happiness: 10 },
              skillGain: { skill: 'prompting', amount: 10 },
            };
          }
          return {
            logText: 'IT flagged sensitive data in your prompts. You received a formal compliance warning.',
            statChanges: { mentalHealth: -10, happiness: -6 },
          };
        },
      },
      {
        id: 'deny_and_work',
        label: 'Quietly disable the scripts and grind manually',
        effectsSummary: '-12 Mental Health · Safe compliance',
        apply: () => ({
          logText: 'You wiped your scripts and returned to late-night manual spreadsheets to avoid HR heat.',
          statChanges: { mentalHealth: -12, happiness: -5 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_boss_unpaid_weekend',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 70,
    categoryTag: 'Office Politics',
    preconditions: { minAge: 19, maxAge: 62 },
    title: 'Friday 4:55 PM Crunch Demand',
    body: 'Just as you shut your laptop for the weekend, your supervisor drops a messy slide deck on your desk claiming it is an emergency by Monday dawn.',
    choices: [
      {
        id: 'negotiate_comp',
        label: 'Push back calmly and negotiate a comp day or bonus',
        skillCheck: { skill: 'negotiation', threshold: 35 },
        effectsSummary: 'Negotiation 35+ · +$1,200 or Calm boundary',
        apply: (state) => {
          if (state.skills.negotiation >= 35 || state.stats.charisma >= 65) {
            return {
              logText: 'Leadership respected your boundary and approved a $1,200 rush stipend.',
              cashChange: 1200,
              statChanges: { mentalHealth: 4, charisma: 4 },
              skillGain: { skill: 'negotiation', amount: 4 },
            };
          }
          return {
            logText: 'Your boss sighed and reluctantly reassigned half the deck to the Monday morning standup.',
            statChanges: { mentalHealth: 2, happiness: 2 },
          };
        },
      },
      {
        id: 'grind_weekend',
        label: 'Swallow your plans and pull a weekend all-nighter',
        effectsSummary: '-8 Mental Health · +$600 Recognition',
        apply: () => ({
          logText: 'You delivered spotless slides at 6 AM Monday, earning praise at the cost of your sleep.',
          cashChange: 600,
          statChanges: { mentalHealth: -8, health: -3, happiness: -5 },
        }),
      },
      {
        id: 'clock_out',
        label: 'Turn off notifications and enjoy your weekend',
        effectsSummary: '+8 Mental Health · +5 Happiness',
        apply: () => ({
          logText: 'Protecting your personal time kept you energized while someone else handled the chaos.',
          statChanges: { mentalHealth: 8, happiness: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_street_crime_witness',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 70,
    categoryTag: 'Street Encounter',
    preconditions: { minAge: 18, maxAge: 64 },
    title: 'Subway Platform Snatch & Grab',
    body: 'A thief snatches an elderly commuter’s bag near the turnstiles and sprints straight toward your staircase.',
    choices: [
      {
        id: 'tackle_thief',
        label: 'Step in and trip the thief heroically',
        riskTag: 'Injury Risk',
        effectsSummary: 'Athletics check · +15 Karma · +6 Fame',
        apply: (state, rng) => {
          if (state.skills.athletics >= 35 || rng() > 0.4) {
            return {
              logText: 'You brought the thief crashing down cleanly! Bystanders cheered and local news snapped your photo.',
              statChanges: { karma: 15, fame: 6, happiness: 10 },
              skillGain: { skill: 'athletics', amount: 5 },
            };
          }
          return {
            logText: 'The thief shoved you hard against the railing before vanishing up the street. Your shoulder throbbed for days.',
            statChanges: { health: -16, karma: 10, happiness: -4 },
          };
        },
      },
      {
        id: 'call_authorities',
        label: 'Shout for station security and snap a clear description',
        effectsSummary: '+8 Karma · Safe intervention',
        apply: () => ({
          logText: 'Your quick description helped transit officers corner the suspect two blocks away.',
          statChanges: { karma: 8, happiness: 4 },
        }),
      },
      {
        id: 'step_aside',
        label: 'Step out of the staircase and stay safe',
        effectsSummary: '-3 Karma · Zero physical risk',
        apply: () => ({
          logText: 'You flattened against the tile wall and stayed clear of danger.',
          statChanges: { karma: -3 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_cafe_flirt',
    lifeStages: ['young_adulthood', 'adulthood'],
    cooldownYears: 4,
    weight: 65,
    categoryTag: 'Social Spark',
    preconditions: { minAge: 18, maxAge: 48 },
    title: 'Spark at the Corner Espresso Bar',
    body: 'A charming stranger accidentally grabs your iced latte, laughs when they realize it, and lingers beside the counter.',
    choices: [
      {
        id: 'ask_number',
        label: 'Offer to buy a fresh round and ask for their number',
        skillCheck: { stat: 'charisma', threshold: 52 },
        effectsSummary: 'Charisma 52+ · +10 Happiness · +5 Charisma',
        apply: (state) => {
          if (state.stats.charisma >= 52 || state.stats.looks >= 58) {
            return {
              logText: 'Twenty minutes of effortless banter turned into a coffee date that lasted until sunset.',
              cashChange: -18,
              statChanges: { happiness: 10, charisma: 5, mentalHealth: 5 },
            };
          }
          return {
            logText: 'They smiled warmly, tapped a wedding band on the counter, and wished you a great morning.',
            statChanges: { happiness: 1, charisma: 2 },
          };
        },
      },
      {
        id: 'witty_banter',
        label: 'Trade a quick joke and brighten each other’s morning',
        effectsSummary: '+5 Happiness · +3 Charisma',
        apply: () => ({
          logText: 'A spontaneous two-minute laugh put a spring in your step all afternoon.',
          statChanges: { happiness: 5, charisma: 3 },
        }),
      },
      {
        id: 'polite_nod',
        label: 'Accept the apology politely and head back to work',
        effectsSummary: 'Calm focus',
        apply: () => ({
          logText: 'You grabbed your cup and stayed locked into your morning checklist.',
          statChanges: { mentalHealth: 1 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_bear_trail',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 7,
    weight: 55,
    categoryTag: 'Wilderness Encounter',
    preconditions: { minAge: 18, maxAge: 65 },
    title: 'Grizzly on the Ridge Trail',
    body: 'Halfway up a pine ridge hike, a massive brown bear steps onto the narrow gravel switchback forty yards ahead.',
    choices: [
      {
        id: 'back_away_slowly',
        label: 'Speak softly, keep eyes steady, and back away slowly',
        effectsSummary: '+4 Survival · Safe retreat',
        apply: () => ({
          logText: 'The bear sniffed the breeze once and ambled back down into the fir trees.',
          statChanges: { mentalHealth: 3, happiness: 3 },
          skillGain: { skill: 'survival', amount: 4 },
        }),
      },
      {
        id: 'make_noise',
        label: 'Raise your jacket overhead and yell loudly',
        effectsSummary: '+4 Survival · +4 Health · Adrenaline rush',
        apply: (_state, rng) => {
          if (rng() < 0.25) {
            return {
              logText: 'Startled, the bear charged two paces before veering off! You twisted an ankle scrambling back.',
              statChanges: { health: -12, mentalHealth: -8 },
            };
          }
          return {
            logText: 'Standing tall convinced the bear you were too much trouble, and it trotted away.',
            statChanges: { happiness: 6 },
            skillGain: { skill: 'survival', amount: 6 },
          };
        },
      },
      {
        id: 'selfie_bear',
        label: 'Edge closer for a viral close-up selfie',
        riskTag: 'Fatal Risk',
        effectsSummary: 'High Fame or Severe Mauling / Fatal',
        apply: (_state, rng) => {
          if (rng() < 0.55) {
            return {
              logText: 'The bear lunged in a blur of claws! Rangers airlifted you out with severe injuries.',
              statChanges: { health: -42, looks: -12, happiness: -25 },
              fatalChance: 0.14,
            };
          }
          return {
            logText: 'Somehow you snapped an absurdly clear selfie from twenty feet and made local headlines!',
            statChanges: { fame: 10, happiness: 6 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_adult_crypto_dm',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 65,
    categoryTag: 'Financial Temptation',
    preconditions: { minAge: 18, maxAge: 68 },
    title: 'Viral Token Launch Tip',
    body: 'An acquaintance from a past conference messages you late at night promising a private allocation before tomorrow’s token listing.',
    choices: [
      {
        id: 'block_scam',
        label: 'Spot the red flags and block the sender',
        effectsSummary: '+4 Smarts · +3 Investing · Zero loss',
        apply: () => ({
          logText: 'Two days later the token rugged completely, proving your skepticism saved your savings.',
          statChanges: { smarts: 4, mentalHealth: 3 },
          skillGain: { skill: 'investing', amount: 3 },
        }),
      },
      {
        id: 'small_bet',
        label: 'Risk a small $1,500 flyer just in case',
        cost: 1500,
        effectsSummary: '-$1,500 · High-volatility flip',
        apply: (state, rng) => {
          if (state.finance.cash < 1500) {
            return {
              logText: 'You lacked the spare cash to gamble on the tip and watched from the sidelines.',
            };
          }
          if (rng() < 0.35 + state.skills.investing * 0.002) {
            return {
              logText: 'You sold cleanly into the opening hype spike and walked out with $5,400 profit!',
              cashChange: 5400,
              statChanges: { happiness: 10 },
              skillGain: { skill: 'investing', amount: 4 },
            };
          }
          return {
            logText: 'Liquidity vanished five minutes after launch. Your $1,500 evaporated.',
            cashChange: -1500,
            statChanges: { happiness: -7, mentalHealth: -4 },
          };
        },
      },
      {
        id: 'big_bet',
        label: 'Wire $10,000 for maximum allocation',
        cost: 10000,
        riskTag: 'Rug-Pull Risk',
        effectsSummary: '-$10,000 · Massive gain or wipeout',
        apply: (state, rng) => {
          if (state.finance.cash < 10000) {
            return {
              logText: 'Your transfer failed due to insufficient liquid funds, unintentionally rescuing your bank account.',
              statChanges: { mentalHealth: 2 },
            };
          }
          if (rng() < 0.28) {
            return {
              logText: 'Incredible timing! You dumped at peak mania for a $38,000 net windfall!',
              cashChange: 38000,
              statChanges: { happiness: 18 },
              skillGain: { skill: 'investing', amount: 6 },
            };
          }
          return {
            logText: 'The developer deleted their account overnight. Your $10,000 vanished completely.',
            cashChange: -10000,
            statChanges: { happiness: -14, mentalHealth: -10 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_adult_traffic_stop',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 4,
    weight: 65,
    categoryTag: 'Civic & Driving',
    preconditions: { minAge: 18, maxAge: 88 },
    title: 'Flashing Lights Behind Your Bumper',
    body: 'You misjudged a downhill speed zone on a quiet Sunday morning, and a patrol cruiser pulls up behind you.',
    choices: [
      {
        id: 'accept_politely',
        label: 'Accept responsibility respectfully and slow down',
        effectsSummary: '-$180 Fine · +4 Karma · +3 Driving',
        apply: () => ({
          logText: 'Your courteous attitude convinced the officer to downgrade the citation to a minor non-moving fine.',
          cashChange: -180,
          statChanges: { karma: 4 },
          skillGain: { skill: 'driving', amount: 3 },
        }),
      },
      {
        id: 'charm_officer',
        label: 'Try to talk your way into a verbal warning',
        skillCheck: { stat: 'charisma', threshold: 62 },
        effectsSummary: 'Charisma 62+ · $0 Warning or $350 Fine',
        apply: (state) => {
          if (state.stats.charisma >= 62 || state.skills.negotiation >= 50) {
            return {
              logText: 'A sincere apology and relaxed conversation earned you a polite warning and zero points.',
              statChanges: { happiness: 6, charisma: 3 },
            };
          }
          return {
            logText: 'The officer stayed unimpressed and wrote the full $350 speeding ticket.',
            cashChange: -350,
            statChanges: { happiness: -5 },
          };
        },
      },
      {
        id: 'contest_court',
        label: 'Contest the radar calibration in traffic court',
        effectsSummary: 'Court gamble · +4 Negotiation',
        apply: (_state, rng) => {
          if (rng() > 0.45) {
            return {
              logText: 'The ticket was dismissed outright in traffic court!',
              statChanges: { happiness: 6 },
              skillGain: { skill: 'negotiation', amount: 4 },
            };
          }
          return {
            logText: 'The judge upheld the ticket plus $280 in court costs.',
            cashChange: -280,
            statChanges: { happiness: -6 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_adult_medical_checkup_flag',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 65,
    categoryTag: 'Health Alert',
    preconditions: { minAge: 22, maxAge: 64 },
    title: 'Clinic Lab Results Voicemail',
    body: 'Your doctor’s office left an unusual message asking you to come back in this week to review elevated inflammatory markers.',
    choices: [
      {
        id: 'see_specialist',
        label: 'Schedule the specialist follow-up immediately',
        cost: 400,
        effectsSummary: '-$400 · +10 Health · Peace of mind',
        apply: (state) => {
          const fee = state.country.healthcarePublic || state.finance.insuranceHealth ? 60 : 400;
          return {
            logText: 'Early treatment caught a stubborn deficiency right in time, restoring your energy within weeks.',
            cashChange: -fee,
            statChanges: { health: 10, mentalHealth: 6, happiness: 4 },
          };
        },
      },
      {
        id: 'clean_lifestyle',
        label: 'Overhaul your sleep, hydration, and daily nutrition first',
        effectsSummary: '+6 Health · +5 Mental Health',
        apply: () => ({
          logText: 'Cutting late-night stress and eating whole foods brought your follow-up numbers cleanly back to normal.',
          statChanges: { health: 6, mentalHealth: 5 },
        }),
      },
      {
        id: 'ignore_voicemail',
        label: 'Delete the voicemail and push through work',
        effectsSummary: '-12 Health · -6 Mental Health',
        apply: () => ({
          logText: 'Ignoring the warning left fatigue lingering all year long.',
          statChanges: { health: -12, mentalHealth: -6, happiness: -4 },
        }),
      },
    ],
  },
  {
    id: 'evt_recession_layoff_threat',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 70,
    categoryTag: 'Macro Economy',
    preconditions: { minAge: 22, requireTrendId: 'trend_recession' },
    title: 'Macro Recession Restructuring',
    body: 'With the broader economy contracting, your industry is cutting 20% of headcount. Your team has to prove indispensable this quarter.',
    trendHook: 'World Economy: Recession Cycle',
    choices: [
      {
        id: 'overtime_sprint',
        label: 'Volunteer for 65-hour weeks to save your seat',
        effectsSummary: '-15 Mental Health · -6 Health · Protects income',
        apply: () => ({
          logText: 'Exhausting sprints kept your name off the layoff list, though burnout is creeping in.',
          statChanges: { mentalHealth: -15, health: -6, happiness: -8 },
          skillGain: { skill: 'negotiation', amount: 4 },
        }),
      },
      {
        id: 'negotiate_severance',
        label: 'Negotiate a generous exit package and pivot',
        skillCheck: { skill: 'negotiation', threshold: 45 },
        effectsSummary: 'Negotiation 45+ · +$18,000 Severance',
        apply: (state) => {
          if (state.skills.negotiation >= 45 || state.stats.charisma >= 70) {
            return {
              logText: 'You negotiated six months of severance and kept your laptop while rivals panicked.',
              cashChange: 18000,
              statChanges: { mentalHealth: 5, happiness: 6 },
            };
          }
          return {
            logText: 'HR offered only the statutory minimum two weeks of pay.',
            cashChange: 2500,
            statChanges: { happiness: -10, mentalHealth: -8 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_npc_surgery_favor',
    lifeStages: ['adulthood', 'middle_age', 'elder'],
    cooldownYears: 12,
    weight: 60,
    categoryTag: 'Relationship Crisis',
    preconditions: { minAge: 25, requireNpcRole: 'Friend' },
    title: 'An Urgent Hospital Call',
    body: '{npc.name} calls from the emergency wing. Insurance denied their specialist procedure and they are $15,000 short.',
    choices: [
      {
        id: 'pay_surgery',
        label: 'Wire the $15,000 immediately',
        cost: 15000,
        effectsSummary: '-$15,000 · +20 Karma · Lifelong NPC Memory',
        apply: (state) => {
          if (state.finance.cash < 15000) {
            return {
              logText: 'You checked your balance and realized you did not have enough liquid cash to cover the bill.',
              statChanges: { mentalHealth: -6, happiness: -5 },
            };
          }
          return {
            logText: 'You wired the $15,000 without hesitation. Their recovery succeeded and they swore they will never forget it.',
            cashChange: -15000,
            statChanges: { karma: 20, happiness: 12 },
            npcMemory: {
              npcRoleOrId: 'target',
              summary: 'Paid for my emergency surgery without blinking',
              sentiment: 'positive',
              relationDelta: 35,
            },
            addFlags: ['paid_friend_surgery'],
          };
        },
      },
      {
        id: 'offer_thoughts',
        label: 'Wish them luck and send flowers instead',
        effectsSummary: '-$80 · -6 Karma · NPC remembers refusal',
        apply: () => ({
          logText: 'You sent a bouquet and kept your money safe. Their replies grew noticeably colder.',
          cashChange: -80,
          statChanges: { karma: -6 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Refused to help when I faced a medical crisis',
            sentiment: 'negative',
            relationDelta: -25,
          },
        }),
      },
    ],
  },
  {
    id: 'evt_sandwich_elder_care',
    lifeStages: ['adulthood', 'middle_age'],
    cooldownYears: 10,
    weight: 65,
    categoryTag: 'Family Duty',
    preconditions: { minAge: 36, maxAge: 62, requireNpcRole: 'Mother' },
    title: 'The Sandwich Generation',
    body: '{npc.name} can no longer safely manage stairs or medications alone. Your siblings are looking to you for a plan.',
    choices: [
      {
        id: 'move_in_home',
        label: 'Move them into your home and coordinate care',
        effectsSummary: '-$4,000/setup · -10 Mental Health · +16 Karma · +25 Relation',
        apply: () => ({
          logText: 'Converting the guest room was stressful, but having family close gave everyone peace of mind.',
          cashChange: -4000,
          statChanges: { karma: 16, mentalHealth: -10, happiness: 6 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Welcomed me into their home when I needed care',
            sentiment: 'positive',
            relationDelta: 25,
          },
        }),
      },
      {
        id: 'luxury_assisted',
        label: 'Fund a private memory & wellness residence',
        cost: 24000,
        effectsSummary: '-$24,000 · +12 Karma · Preserves work-life balance',
        apply: (state) => {
          if (state.finance.cash < 24000) {
            return {
              logText: 'You could not afford the private deposit and had to apply for state elder support.',
              statChanges: { mentalHealth: -8 },
            };
          }
          return {
            logText: 'You secured a sunlit suite with 24/7 nurses. Your parent loves the garden.',
            cashChange: -24000,
            statChanges: { karma: 12, mentalHealth: 4, happiness: 5 },
            npcMemory: {
              npcRoleOrId: 'target',
              summary: 'Funded a top-tier care residence for me',
              sentiment: 'positive',
              relationDelta: 18,
            },
          };
        },
      },
      {
        id: 'ignore_elder',
        label: 'Leave it to the state and stay focused on yourself',
        effectsSummary: '-18 Karma · -30 Relation',
        apply: () => ({
          logText: 'You declined to step in. Family group chats went completely silent.',
          statChanges: { karma: -18, happiness: -6 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Abandoned me when my health declined',
            sentiment: 'negative',
            relationDelta: -30,
          },
        }),
      },
    ],
  },
  {
    id: 'evt_hoa_neighbor_fence',
    lifeStages: ['adulthood', 'middle_age', 'elder'],
    cooldownYears: 8,
    weight: 50,
    categoryTag: 'Neighborhood Dispute',
    preconditions: { minAge: 28 },
    title: 'Neighborhood & HOA Dispute',
    body: 'Your neighbor planted invasive bamboo right against your property line—and the HOA fined YOU $1,200 for the overhang.',
    choices: [
      {
        id: 'negotiate_calmly',
        label: 'Invite them for tea and split a landscaper',
        skillCheck: { stat: 'charisma', threshold: 55 },
        effectsSummary: 'Charisma 55+ · -$400 · +8 Karma',
        apply: (state) => {
          if (state.stats.charisma >= 55) {
            return {
              logText: 'They apologized and paid the entire HOA fine themselves!',
              statChanges: { karma: 8, happiness: 6 },
            };
          }
          return {
            logText: 'The chat went nowhere, and you split the $600 clearing bill.',
            cashChange: -600,
            statChanges: { mentalHealth: -4 },
          };
        },
      },
      {
        id: 'lawsuit_counter',
        label: 'File a civil nuisance claim in small claims court',
        effectsSummary: '-$300 Filing · Potential $2,500 settlement',
        apply: (_state, rng) => {
          if (rng() > 0.4) {
            return {
              logText: 'The magistrate ruled in your favor and awarded $2,500 in damages!',
              cashChange: 2200,
              statChanges: { happiness: 8, karma: -3 },
            };
          }
          return {
            logText: 'The case was dismissed on a technicality, costing you $300.',
            cashChange: -300,
            statChanges: { happiness: -6 },
          };
        },
      },
    ],
  },

  // === MIDDLE AGE & ELDER (AGES 40+) ===
  {
    id: 'evt_midlife_reinvention',
    lifeStages: ['adulthood', 'middle_age'],
    cooldownYears: 20,
    weight: 60,
    categoryTag: 'Midlife Turning Point',
    preconditions: { minAge: 40, maxAge: 55 },
    title: 'Midlife Inflection Point',
    body: 'Staring at your reflection before dawn, you wonder if the next thirty years should look completely different from the last thirty.',
    choices: [
      {
        id: 'buy_sports_car',
        label: 'Blow $35,000 on a vintage convertible roadster',
        cost: 35000,
        effectsSummary: '-$35,000 · +16 Happiness · +8 Looks',
        apply: (state) => {
          if (state.finance.cash < 35000) {
            return {
              logText: 'You test-drove the roadster, checked your bank app, and settled for a crisp espresso instead.',
              statChanges: { happiness: 3 },
            };
          }
          return {
            logText: 'Top down along the coast! Everyone at work noticed the sudden grin on your face.',
            cashChange: -35000,
            statChanges: { happiness: 16, looks: 8, mentalHealth: 10 },
          };
        },
      },
      {
        id: 'sabbatical_reset',
        label: 'Take a mindfulness sabbatical and train new skills',
        effectsSummary: '+18 Mental Health · +8 Health · +8 Writing',
        apply: () => ({
          logText: 'Stepping off the treadmill restored your sleep, posture, and creative clarity.',
          statChanges: { mentalHealth: 18, health: 8, happiness: 12 },
          skillGain: { skill: 'writing', amount: 8 },
        }),
      },
    ],
  },
  {
    id: 'evt_senior_class_reunion',
    lifeStages: ['adulthood', 'middle_age', 'elder'],
    cooldownYears: 8,
    weight: 65,
    categoryTag: 'Nostalgia & Legacy',
    preconditions: { minAge: 45, maxAge: 95 },
    title: 'Milestone Alumni Reunion',
    body: 'A crisp printed invitation arrives for your milestone reunion banquet downtown. Old friends and rivals alike have RSVP’d.',
    choices: [
      {
        id: 'host_toast',
        label: 'Show up early and buy a champagne toast for the table',
        cost: 600,
        effectsSummary: '-$600 · +10 Happiness · +6 Charisma',
        apply: (state) => {
          const spend = state.finance.cash >= 600 ? 600 : 0;
          return {
            logText: spend
              ? 'Your warm toast united old classmates and sparked hours of unforgettable stories.'
              : 'You swapped stories by the punch bowl and reminded everyone why you still have it.',
            cashChange: -spend,
            statChanges: { happiness: 10, charisma: 6, mentalHealth: 4 },
          };
        },
      },
      {
        id: 'quiet_catchup',
        label: 'Catch up quietly in a corner booth with two close friends',
        effectsSummary: '+8 Mental Health · +6 Happiness',
        apply: () => ({
          logText: 'Skip the small talk—two hours with old friends who truly know you felt priceless.',
          statChanges: { mentalHealth: 8, happiness: 6 },
        }),
      },
      {
        id: 'skip_reunion',
        label: 'Send regrets and enjoy a quiet night at home',
        effectsSummary: '+4 Mental Health',
        apply: () => ({
          logText: 'You stayed in slippers with good music and zero social comparison.',
          statChanges: { mentalHealth: 4, happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_senior_lifestyle_ultimatum',
    lifeStages: ['middle_age', 'elder'],
    cooldownYears: 5,
    weight: 75,
    categoryTag: 'Longevity Check',
    preconditions: { minAge: 50 },
    title: 'Physician’s Longevity Crossroads',
    body: 'After reviewing your blood pressure and joint mobility, your doctor lays out a stark choice for how your golden decades will unfold.',
    choices: [
      {
        id: 'daily_walks',
        label: 'Commit to morning walks, stretching, and Mediterranean meals',
        effectsSummary: '+12 Health · +6 Mental Health · +4 Happiness',
        apply: () => ({
          logText: 'Within six months your energy rebounded like you had turned the clock back ten years.',
          statChanges: { health: 12, mentalHealth: 6, happiness: 4 },
        }),
      },
      {
        id: 'enjoy_indulgences',
        label: 'Tell the doctor you prefer rich food and zero lectures',
        effectsSummary: '+8 Happiness · -8 Health',
        apply: () => ({
          logText: 'You ordered double cheesecake on the ride home and decided quality beats counting calories.',
          statChanges: { happiness: 8, health: -8 },
        }),
      },
      {
        id: 'hire_wellness_coach',
        label: 'Hire a private longevity trainer ($2,200)',
        cost: 2200,
        effectsSummary: '-$2,200 · +16 Health · +4 Looks',
        apply: (state) => {
          if (state.finance.cash < 2200) {
            return {
              logText: 'You couldn’t spare the private trainer fee, so you picked up resistance bands for home.',
              statChanges: { health: 5 },
            };
          }
          return {
            logText: 'Tailored mobility coaching kept your joints strong and posture sharp.',
            cashChange: -2200,
            statChanges: { health: 16, looks: 4, mentalHealth: 6 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_senior_bucket_list',
    lifeStages: ['elder'],
    cooldownYears: 4,
    weight: 85,
    categoryTag: 'Golden Years',
    preconditions: { minAge: 65 },
    title: 'Autumn Years Bucket List',
    body: 'You flip open a blank notebook over morning tea and decide this year deserves one unforgettable memory.',
    choices: [
      {
        id: 'alpine_scenic_trip',
        label: 'Book a scenic railway & alpine lodge journey ($3,500)',
        cost: 3500,
        effectsSummary: '-$3,500 · +14 Happiness · +8 Mental Health',
        apply: (state) => {
          if (state.finance.cash < 3500) {
            return {
              logText: 'You settled for a local botanical train day-trip instead and loved every mile.',
              statChanges: { happiness: 7, mentalHealth: 5 },
            };
          }
          return {
            logText: 'Glacier peaks outside your train window reminded you how vast and joyful the world remains.',
            cashChange: -3500,
            statChanges: { happiness: 14, mentalHealth: 8, health: 3 },
          };
        },
      },
      {
        id: 'mentor_youth',
        label: 'Volunteer to mentor students and share life lessons',
        effectsSummary: '+14 Karma · +8 Charisma · +8 Happiness',
        apply: () => ({
          logText: 'Students hung on every hard-won story you told about resilience and timing.',
          statChanges: { karma: 14, charisma: 8, happiness: 8 },
        }),
      },
      {
        id: 'write_memoir',
        label: 'Draft chapters of your family memoir on the porch',
        effectsSummary: '+8 Writing · +6 Smarts · +6 Mental Health',
        apply: () => ({
          logText: 'Documenting decades of triumphs and mistakes gave your legacy lasting shape.',
          statChanges: { smarts: 6, mentalHealth: 6, happiness: 6 },
          skillGain: { skill: 'writing', amount: 8 },
        }),
      },
    ],
  },

  // === CAREER / SUPERNATURAL SPECIALS ===
  {
    id: 'evt_mafia_heist_op',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 6,
    weight: 75,
    categoryTag: 'Underworld Operation',
    preconditions: { minAge: 20, careerTracks: ['Mafia', 'Dealer', 'Street Hustler'] },
    title: 'Armored Vault Score',
    body: 'Your crew spotted an unguarded armored bullion transfer outside the central clearinghouse. Pull this off and your street rank skyrockets.',
    choices: [
      {
        id: 'run_heist_minigame',
        label: 'Crack the vault yourself (Interactive Heist)',
        effectsSummary: 'Triggers Vault Mini-Game · High Cash or Prison',
        apply: () => ({
          logText: 'You slipped on a thermal mask and moved toward the vault lock...',
          triggerMiniGame: 'bank_heist',
        }),
      },
      {
        id: 'pass_score',
        label: 'Tip off a rival and lay low',
        effectsSummary: '+4 Karma · Zero heat',
        apply: () => ({
          logText: 'Letting the rivals walk into an FBI sting kept your record spotless.',
          statChanges: { karma: 4, mentalHealth: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_military_deployment',
    lifeStages: ['young_adulthood', 'adulthood'],
    cooldownYears: 4,
    weight: 80,
    categoryTag: 'Military Service',
    preconditions: { minAge: 19, careerTracks: ['Military'] },
    title: 'Tactical Deployment Order',
    body: 'Command assigned your unit to clear a contested supply corridor before dawn.',
    choices: [
      {
        id: 'lead_sweep',
        label: 'Lead the minesweeper squad (Tactical Mini-Game)',
        effectsSummary: 'Triggers Tactical Mini-Game · Medal & Promotion chance',
        apply: () => ({
          logText: 'You strapped on your tactical kit and stepped onto the perimeter grid...',
          triggerMiniGame: 'tactical_sweep',
        }),
      },
      {
        id: 'logistics_support',
        label: 'Request rear logistics & communications duty',
        effectsSummary: '+4 Mechanics · Safe tour',
        apply: () => ({
          logText: 'You kept supply drones flying cleanly throughout the operation.',
          skillGain: { skill: 'mechanics', amount: 4 },
          statChanges: { mentalHealth: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_supernatural_vampire_bite',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 99,
    weight: 60,
    categoryTag: 'Supernatural Encounter',
    preconditions: { minAge: 20, requireSupernatural: true, flagsNone: ['is_vampire'] },
    title: 'Midnight Invitation at the Velvet Crypt',
    body: 'A centuries-old aristocrat steps out of the mist and offers you the Dark Gift—eternal youth and nocturnal power, at the cost of sunlight and bloodlust.',
    choices: [
      {
        id: 'accept_gift',
        label: 'Accept the Dark Gift and become immortal',
        effectsSummary: 'Unlocks Vampire Path · +30 Looks · +30 Charisma · -25 Karma',
        apply: () => ({
          logText: 'Cold fire raced through your veins. Your reflection vanished, and time ceased to touch you.',
          statChanges: { looks: 30, charisma: 30, health: 25, karma: -25 },
          addFlags: ['is_vampire'],
        }),
      },
      {
        id: 'refuse_garlic',
        label: 'Decline and step back into the streetlights',
        effectsSummary: '+10 Karma · Remain mortal',
        apply: () => ({
          logText: 'You chose warm mornings and a human lifespan over eternal shadow.',
          statChanges: { karma: 10, mentalHealth: 5 },
        }),
      },
    ],
  },

  // === INCARCERATED / PRISON LIFE ===
  {
    id: 'evt_prison_yard_confrontation',
    lifeStages: ['childhood', 'adolescence', 'young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 2,
    weight: 85,
    categoryTag: 'Prison Yard',
    preconditions: { requirePrison: true },
    title: 'Cellblock Yard Standoff',
    body: 'Two veterans block the weight bench in the concrete yard and tell you to hand over your commissary snacks before count.',
    choices: [
      {
        id: 'stand_firm_yard',
        label: 'Square your shoulders and refuse to budge',
        skillCheck: { skill: 'athletics', threshold: 35 },
        effectsSummary: 'Athletics 35+ · Respect in the yard or Bruised ribs',
        apply: (state, rng) => {
          if (state.skills.athletics >= 35 || rng() > 0.5) {
            return {
              logText: 'You stood toe-to-toe without flinching. Word spread that you are no easy target.',
              statChanges: { charisma: 6, mentalHealth: 4, happiness: 4 },
              skillGain: { skill: 'athletics', amount: 4 },
            };
          }
          return {
            logText: 'A scuffle broke out by the bleachers before guards pepper-sprayed the yard.',
            statChanges: { health: -16, happiness: -10, mentalHealth: -6 },
          };
        },
      },
      {
        id: 'trade_calmly',
        label: 'Toss them half the snacks and stay out of yard drama',
        effectsSummary: '+4 Mental Health · Safe routine',
        apply: () => ({
          logText: 'Buying peace with a couple packs of ramen kept you out of solitary confinement.',
          statChanges: { mentalHealth: 4, happiness: -2 },
        }),
      },
      {
        id: 'report_guards',
        label: 'Report the extortion attempt to the cellblock sergeant',
        riskTag: 'Retaliation Risk',
        effectsSummary: '+4 Karma · High yard hostility risk',
        apply: (_state, rng) => {
          if (rng() < 0.45) {
            return {
              logText: 'Guards transferred the aggressor, though someone shoved you down the laundry stairs two days later.',
              statChanges: { health: -14, karma: 4, mentalHealth: -6 },
            };
          }
          return {
            logText: 'The sergeant moved you to a quieter wing with library access.',
            statChanges: { karma: 4, smarts: 3, mentalHealth: 4 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_prison_contraband_offer',
    lifeStages: ['childhood', 'adolescence', 'young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 2,
    weight: 75,
    categoryTag: 'Cellblock Hustle',
    preconditions: { requirePrison: true },
    title: 'Contraband Package in the Laundry Room',
    body: 'A trustee offers you $600 on your outside account to stash a wrapped burner phone inside the laundry bins until Friday.',
    choices: [
      {
        id: 'decline_smuggle',
        label: 'Refuse flatly and keep your release date clean',
        effectsSummary: '+6 Karma · +4 Mental Health',
        apply: () => ({
          logText: 'Keeping your nose clean kept your parole timeline completely intact.',
          statChanges: { karma: 6, mentalHealth: 4 },
        }),
      },
      {
        id: 'smuggle_phone',
        label: 'Hide the package and collect the $600 payout',
        riskTag: '+2 Years Sentence Risk',
        effectsSummary: '+$600 or +2 Years Added',
        apply: (_state, rng) => {
          if (rng() < 0.42) {
            return {
              logText: 'Dogs alerted during a midnight shakedown! Two extra years were tacked onto your sentence.',
              statChanges: { happiness: -18, mentalHealth: -12, karma: -12 },
              prisonYears: 2,
            };
          }
          return {
            logText: 'You moved the package without a single guard noticing and pocketed $600.',
            cashChange: 600,
            statChanges: { happiness: 6, karma: -8 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_prison_escape_tunnel',
    lifeStages: ['adolescence', 'young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 3,
    weight: 60,
    categoryTag: 'Prison Escape Opportunity',
    preconditions: { minAge: 14, requirePrison: true },
    title: 'Loose Maintenance Grate',
    body: 'Working kitchen cleanup near the outer courtyard, you notice two rusted bolts missing from an unmonitored utility grate.',
    choices: [
      {
        id: 'attempt_breakout',
        label: 'Slip through after dusk (Escape Mini-Game)',
        effectsSummary: 'Triggers Prison Escape Mini-Game · Freedom or +2 Yrs',
        apply: () => ({
          logText: 'You waited for the spotlight rotation and slid silently into the maintenance tunnel...',
          triggerMiniGame: 'prison_escape',
        }),
      },
      {
        id: 'wait_sentence',
        label: 'Report the loose grate and serve your remaining time',
        effectsSummary: '+8 Karma · +3 Mental Health',
        apply: () => ({
          logText: 'Doing your time honestly felt better than risking another two years in Maximum.',
          statChanges: { karma: 8, mentalHealth: 3 },
        }),
      },
    ],
  },

  // === EXPANDED LIFE EVENT POOL (44 ADDITIONAL UNIQUE EVENTS) ===
  {
    id: 'evt_infancy_first_word',
    lifeStages: ['infancy'],
    cooldownYears: 4,
    weight: 80,
    categoryTag: 'Early Milestone',
    preconditions: { minAge: 1, maxAge: 3 },
    title: 'First Clear Sentence at Dinner',
    body: 'Everyone goes quiet at the kitchen table as you point straight at the dessert bowl and form a surprisingly crisp phrase.',
    choices: [
      {
        id: 'polite_please',
        label: 'Say a remarkably clear "May I have some, please?"',
        effectsSummary: '+5 Smarts · +5 Charisma · +4 Karma',
        apply: () => ({
          logText: 'Your parents practically cheered and snapped five photos on the spot.',
          statChanges: { smarts: 5, charisma: 5, karma: 4, happiness: 4 },
        }),
      },
      {
        id: 'demand_loudly',
        label: 'Bang your spoon and yell "COOKIE NOW!"',
        effectsSummary: '+4 Happiness · +3 Charisma',
        apply: () => ({
          logText: 'You got half a cookie through sheer theatrical confidence.',
          statChanges: { happiness: 4, charisma: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_infancy_daycare_toy',
    lifeStages: ['infancy'],
    cooldownYears: 3,
    weight: 78,
    categoryTag: 'Daycare Social',
    preconditions: { minAge: 2, maxAge: 4 },
    title: 'Firetruck Tussle at Daycare',
    body: 'Another toddler reaches for the exact red toy firetruck you just set down by the rug.',
    choices: [
      {
        id: 'share_truck',
        label: 'Push the firetruck halfway toward them to play together',
        effectsSummary: '+6 Karma · +4 Charisma · +3 Happiness',
        apply: () => ({
          logText: 'Taking turns pushing the truck around the rug made your first daycare friend.',
          statChanges: { karma: 6, charisma: 4, happiness: 3 },
        }),
      },
      {
        id: 'snatch_back',
        label: 'Grab it back and dash behind the beanbag',
        effectsSummary: '-4 Karma · +2 Athletics',
        apply: () => ({
          logText: 'The teacher mediated a five-minute timer while you guarded the ladder.',
          statChanges: { karma: -4, happiness: 1 },
          skillGain: { skill: 'athletics', amount: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_infancy_grocery_cart',
    lifeStages: ['infancy'],
    cooldownYears: 3,
    weight: 72,
    categoryTag: 'Family Errands',
    preconditions: { minAge: 1, maxAge: 4 },
    title: 'Bright Cereal Boxes on Aisle 5',
    body: 'Riding high in the shopping cart seat, you spot a towering display of neon sugar cereal within arm’s reach.',
    choices: [
      {
        id: 'smile_shoppers',
        label: 'Wave happily at passing shoppers instead',
        effectsSummary: '+4 Charisma · +4 Happiness',
        apply: () => ({
          logText: 'Three strangers waved back and told your parents what a sweet kid you are.',
          statChanges: { charisma: 4, happiness: 4, karma: 2 },
        }),
      },
      {
        id: 'tug_box',
        label: 'Tug the bottom box like a Jenga block',
        effectsSummary: '-3 Karma · +2 Smarts',
        apply: () => ({
          logText: 'Six cereal boxes toppled cleanly onto the floor before your parent caught the seventh.',
          statChanges: { karma: -3, smarts: 2, happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_child_spelling_bee',
    lifeStages: ['childhood'],
    cooldownYears: 4,
    weight: 75,
    categoryTag: 'School Award',
    preconditions: { minAge: 6, maxAge: 11, requireEnrolled: true },
    title: 'Auditorium Spelling Bee Finals',
    body: 'Only three finalists remain on stage under hot auditorium lights. The announcer reads a tricky double-consonant word.',
    choices: [
      {
        id: 'sound_carefully',
        label: 'Trace the letters calmly on your palm and spell it out',
        skillCheck: { stat: 'smarts', threshold: 52 },
        effectsSummary: 'Smarts 52+ · Trophy & +7 Smarts',
        apply: (state) => {
          if (state.stats.smarts >= 52) {
            return {
              logText: 'Ding! You nailed every syllable and carried home the gold-painted ribbon!',
              statChanges: { smarts: 7, happiness: 10, charisma: 4 },
              addFlags: ['spelling_bee_champ'],
            };
          }
          return {
            logText: 'One silent vowel tripped you up in third place, though everyone applauded your poise.',
            statChanges: { smarts: 4, happiness: 2 },
          };
        },
      },
      {
        id: 'wing_it_fast',
        label: 'Rattle off your best instinct quickly',
        effectsSummary: '+3 Smarts · +2 Charisma',
        apply: (_state, rng) => {
          if (rng() > 0.55) {
            return {
              logText: 'Pure instinct carried you straight into the final round victory!',
              statChanges: { smarts: 4, happiness: 8, charisma: 3 },
            };
          }
          return {
            logText: 'You missed by one letter and bowed playfully to the crowd.',
            statChanges: { charisma: 3, happiness: -2 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_child_broken_window',
    lifeStages: ['childhood'],
    cooldownYears: 5,
    weight: 70,
    categoryTag: 'Neighborhood Mischief',
    preconditions: { minAge: 6, maxAge: 11 },
    title: 'Line Drive Through the Greenhouse',
    body: 'A crisp line drive off your bat sails right over the hedge and shatters a neighbor’s sunroom pane.',
    choices: [
      {
        id: 'own_up_window',
        label: 'Knock on their front door immediately and apologize',
        effectsSummary: '+10 Karma · +3 Charisma · Yard chores',
        apply: () => ({
          logText: 'The neighbor respected your honesty and let you work it off by raking leaves for two weekends.',
          statChanges: { karma: 10, charisma: 3, happiness: 2 },
        }),
      },
      {
        id: 'bolt_down_alley',
        label: 'Sprint down the alley and hide the bat',
        effectsSummary: '-9 Karma · +3 Athletics',
        apply: () => ({
          logText: 'You ducked away unseen, though you avoided walking past that house all summer.',
          statChanges: { karma: -9, mentalHealth: -3 },
          skillGain: { skill: 'athletics', amount: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_child_treehouse_fall',
    lifeStages: ['childhood'],
    cooldownYears: 5,
    weight: 65,
    categoryTag: 'Health & Luck',
    preconditions: { minAge: 6, maxAge: 11 },
    title: 'Creaking Branch Above the Creek',
    body: 'Climbing the big oak behind the park, the mossy branch beneath your sneaker snaps loudly.',
    choices: [
      {
        id: 'grab_upper_limb',
        label: 'Lunge for the sturdy upper bough and lower yourself down',
        effectsSummary: 'Athletics check · Safe drop or Sprained wrist',
        apply: (state, rng) => {
          if (state.skills.athletics >= 20 || rng() > 0.4) {
            return {
              logText: 'Your grip held fast! You swung cleanly to the trunk with only scraped palms.',
              statChanges: { happiness: 4 },
              skillGain: { skill: 'athletics', amount: 4 },
            };
          }
          return {
            logText: 'You tumbled six feet into soft mud and earned a neon plaster cast on your wrist.',
            statChanges: { health: -10, happiness: -5 },
          };
        },
      },
      {
        id: 'tuck_roll',
        label: 'Tuck your chin and drop onto the grassy bank',
        effectsSummary: '-6 Health · +3 Survival',
        apply: () => ({
          logText: 'Rolling through the landing saved your ankles, leaving just muddy knees.',
          statChanges: { health: -6, happiness: -2 },
          skillGain: { skill: 'survival', amount: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_child_field_trip_zoo',
    lifeStages: ['childhood'],
    cooldownYears: 4,
    weight: 72,
    categoryTag: 'School Field Trip',
    preconditions: { minAge: 5, maxAge: 11, requireEnrolled: true },
    title: 'Chaos on the Zoo Field Trip',
    body: 'At the reptile house, a daredevil classmate reaches toward an "Employees Only" unlocked glass panel.',
    choices: [
      {
        id: 'stop_classmate',
        label: 'Pull them back and flag the chaperone immediately',
        effectsSummary: '+8 Karma · +4 Smarts · Teacher praise',
        apply: () => ({
          logText: 'The zookeeper thanked you personally and gave your group a private tortoise feeding tour!',
          statChanges: { karma: 8, smarts: 4, happiness: 8 },
        }),
      },
      {
        id: 'laugh_watch',
        label: 'Pull out a disposable camera to watch what happens',
        effectsSummary: '-6 Karma · +3 Happiness · Class chaos',
        apply: () => ({
          logText: 'Alarms chirped across the whole pavilion, cutting the bus trip twenty minutes short.',
          statChanges: { karma: -6, happiness: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_child_lemonade_stand',
    lifeStages: ['childhood'],
    cooldownYears: 4,
    weight: 68,
    categoryTag: 'Money & Entrepreneurship',
    preconditions: { minAge: 6, maxAge: 11 },
    title: 'Heatwave Lemonade Stand',
    body: 'A Saturday street festival brings hundreds of thirsty walkers right past your front curb.',
    choices: [
      {
        id: 'upsell_cookies',
        label: 'Pair fresh ice-cold lemonade with homemade cookies ($10 setup)',
        effectsSummary: '+$85 Profit · +4 Negotiation · +4 Smarts',
        apply: () => ({
          logText: 'You sold out two coolers before 3 PM and counted $85 in crisp singles!',
          cashChange: 85,
          statChanges: { smarts: 4, happiness: 7 },
          skillGain: { skill: 'negotiation', amount: 4 },
        }),
      },
      {
        id: 'give_free_elderly',
        label: 'Offer half price and free cups to tired runners and seniors',
        effectsSummary: '+$25 · +10 Karma · +5 Happiness',
        apply: () => ({
          logText: 'Neighbors praised your kindness all week and tipped generously in the jar.',
          cashChange: 25,
          statChanges: { karma: 10, happiness: 8, charisma: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_child_grandparent_cookie',
    lifeStages: ['childhood'],
    cooldownYears: 5,
    weight: 66,
    categoryTag: 'Family Bond',
    preconditions: { minAge: 5, maxAge: 11, requireNpcRole: 'Grandmother' },
    title: 'Baking Sunday with {npc.name}',
    body: '{npc.name} invites you into a flour-dusted kitchen to share a secret three-generation pastry recipe.',
    choices: [
      {
        id: 'listen_stories',
        label: 'Learn every step carefully and listen to family history',
        effectsSummary: '+8 Happiness · +6 Karma · +15 Grandparent Relation',
        apply: () => ({
          logText: 'Warm pastries and stories from decades past made the afternoon unforgettable.',
          statChanges: { happiness: 8, karma: 6, mentalHealth: 4 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Baked our family recipe together with real care',
            sentiment: 'positive',
            relationDelta: 15,
          },
        }),
      },
      {
        id: 'frosting_fight',
        label: 'Flick a dab of frosting on their nose and laugh',
        effectsSummary: '+10 Happiness · +10 Relation',
        apply: () => ({
          logText: 'A playful flour-and-frosting truce filled the entire kitchen with laughter.',
          statChanges: { happiness: 10, charisma: 3 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Shared a joyful afternoon baking together',
            sentiment: 'positive',
            relationDelta: 10,
          },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_drivers_ed',
    lifeStages: ['adolescence'],
    cooldownYears: 4,
    weight: 76,
    categoryTag: 'Teen Milestone · Driving',
    preconditions: { minAge: 16, maxAge: 17 },
    title: 'Parallel Parking Road Test',
    body: 'With your state driving examiner scribbling silently beside you, only one tight parallel parking spot stands between you and your license.',
    choices: [
      {
        id: 'calm_mirrors',
        label: 'Check every mirror slowly and ease smoothly along the curb',
        skillCheck: { stat: 'smarts', threshold: 48 },
        effectsSummary: 'Passed check · +6 Driving · +8 Happiness',
        apply: (state) => {
          if (state.stats.smarts >= 48 || state.skills.driving >= 15) {
            return {
              logText: 'Clean on the very first pull-in! You walked out clutching your brand-new driver license.',
              statChanges: { happiness: 8, mentalHealth: 4 },
              skillGain: { skill: 'driving', amount: 10 },
            };
          }
          return {
            logText: 'You tapped the rubber cone slightly and had to rebook for next month.',
            statChanges: { happiness: -5 },
            skillGain: { skill: 'driving', amount: 4 },
          };
        },
      },
      {
        id: 'chat_examiner',
        label: 'Crack a light joke to ease the tension while steering',
        effectsSummary: '+4 Charisma · Risky focus',
        apply: (_state, rng) => {
          if (rng() > 0.45) {
            return {
              logText: 'The examiner chuckled, checked the box, and handed you your temporary pass!',
              statChanges: { charisma: 4, happiness: 8 },
              skillGain: { skill: 'driving', amount: 8 },
            };
          }
          return {
            logText: 'Your wheels kissed the curb mid-sentence. Failed by two points.',
            statChanges: { happiness: -6 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_teen_sports_tryout',
    lifeStages: ['adolescence'],
    cooldownYears: 3,
    weight: 72,
    categoryTag: 'High School Athletics',
    preconditions: { minAge: 13, maxAge: 17, requireEnrolled: true },
    title: 'Varsity Roster Tryouts',
    body: 'Coach posts one remaining varsity jersey slot during final conditioning sprints.',
    choices: [
      {
        id: 'sprint_all_out',
        label: 'Leave everything on the turf in final sprints',
        effectsSummary: '+6 Health · +8 Athletics · Roster shot',
        apply: (state, rng) => {
          if (state.stats.health >= 55 || state.skills.athletics >= 25 || rng() > 0.45) {
            return {
              logText: 'Coach tapped your shoulder after the whistle—you made varsity!',
              statChanges: { health: 6, happiness: 10, looks: 3 },
              skillGain: { skill: 'athletics', amount: 8 },
            };
          }
          return {
            logText: 'Cramps slowed your last lap, earning you a spot on Junior Varsity to build up.',
            statChanges: { health: 4, happiness: -3 },
            skillGain: { skill: 'athletics', amount: 5 },
          };
        },
      },
      {
        id: 'team_manager',
        label: 'Apply to manage analytics, gear, and film instead',
        effectsSummary: '+4 Smarts · +4 Charisma · +3 Coding',
        apply: () => ({
          logText: 'Coaches loved your stats sheets, giving you sideline passes for every away game.',
          statChanges: { smarts: 4, charisma: 4, happiness: 5 },
          skillGain: { skill: 'coding', amount: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_scholarship_essay',
    lifeStages: ['adolescence'],
    cooldownYears: 5,
    weight: 74,
    categoryTag: 'Education & Merit',
    preconditions: { minAge: 16, maxAge: 17, requireEnrolled: true },
    title: 'National Merit Essay Deadline',
    body: 'A $10,000 community scholarship closes tonight at midnight. Your draft is half-finished and friends are calling to go out.',
    choices: [
      {
        id: 'polish_midnight',
        label: 'Brew tea, decline plans, and craft an honest draft',
        effectsSummary: '+6 Smarts · +6 Writing · Merit boost',
        apply: (state) => {
          const boost = state.stats.smarts >= 68 ? 10 : 6;
          return {
            logText: 'You hit submit at 11:52 PM with the strongest essay you have ever written.',
            statChanges: { smarts: 6, happiness: boost, mentalHealth: -2 },
            skillGain: { skill: 'writing', amount: 6 },
            addFlags: state.stats.smarts >= 70 ? ['scholarship_finalist'] : [],
          };
        },
      },
      {
        id: 'rush_and_go',
        label: 'Submit a rushed three-paragraph note and join friends',
        effectsSummary: '+5 Happiness · Weak application',
        apply: () => ({
          logText: 'The diner milkshakes were great, though your essay stayed untouched in the committee’s recycle stack.',
          statChanges: { happiness: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_detention_appeal',
    lifeStages: ['adolescence'],
    cooldownYears: 4,
    weight: 62,
    categoryTag: 'High School Discipline',
    preconditions: { minAge: 12, maxAge: 17, requireEnrolled: true },
    title: 'Saturday Morning Detention Appeal',
    body: 'A misunderstanding over a hallway food fight put your name on the Saturday clean-up roster.',
    choices: [
      {
        id: 'help_custodian',
        label: 'Show up early, clean thoroughly, and help the custodian',
        effectsSummary: '+10 Karma · +3 Charisma · Early dismissal',
        apply: () => ({
          logText: 'The dean noticed your hustle and scrubbed the mark completely from your behavior sheet.',
          statChanges: { karma: 10, charisma: 3, happiness: 3 },
        }),
      },
      {
        id: 'skip_saturday',
        label: 'Sleep in and blow off Saturday detention completely',
        effectsSummary: '-8 Karma · +3 Happiness · Grade penalty',
        apply: () => ({
          logText: 'Skipping earned you an extra week of lunch suspension, though Saturday morning sleep felt heavenly.',
          statChanges: { karma: -8, happiness: 3, smarts: -2 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_cyber_rumor',
    lifeStages: ['adolescence'],
    cooldownYears: 4,
    weight: 68,
    categoryTag: 'Social Media Drama',
    preconditions: { minAge: 13, maxAge: 17 },
    title: 'Edited Screenshot in the Group Chat',
    body: 'Someone dropped a doctored screenshot mocking a quiet junior into a 40-person high school chat.',
    choices: [
      {
        id: 'call_out_fake',
        label: 'Reply publicly that the screenshot is fake and step in',
        effectsSummary: '+12 Karma · +5 Charisma · -3 Mental Health',
        apply: () => ({
          logText: 'Three others backed you up right away, shutting the bullying thread down cold.',
          statChanges: { karma: 12, charisma: 5, mentalHealth: -3, happiness: 6 },
        }),
      },
      {
        id: 'dm_quietly',
        label: 'DM the victim privately to check if they are okay',
        effectsSummary: '+7 Karma · +4 Mental Health',
        apply: () => ({
          logText: 'Your private kindness meant the world to them during an awful week.',
          statChanges: { karma: 7, mentalHealth: 4, happiness: 3 },
        }),
      },
      {
        id: 'repost_laugh',
        label: 'Drop a laughing emoji and forward it to friends',
        effectsSummary: '-12 Karma · Rumor blowback risk',
        apply: () => ({
          logText: 'Screenshot chains travel both ways—half your contacts lost respect for you overnight.',
          statChanges: { karma: -12, mentalHealth: -5, happiness: -2 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_first_concert',
    lifeStages: ['adolescence'],
    cooldownYears: 4,
    weight: 66,
    categoryTag: 'Teen Youth Culture',
    preconditions: { minAge: 14, maxAge: 17 },
    title: 'Sold-Out Arena Ticket Outside the Venue',
    body: 'Your favorite indie band plays downtown tonight. A guy near the box office offers a last-minute paper ticket for $60.',
    choices: [
      {
        id: 'check_barcode_buy',
        label: 'Verify at the box window first before paying $60',
        effectsSummary: '-$60 · +12 Happiness · Great memory',
        apply: () => ({
          logText: 'The ticket scanned green! Screaming every chorus from the floor left your voice hoarse for days.',
          cashChange: -60,
          statChanges: { happiness: 12, charisma: 3 },
        }),
      },
      {
        id: 'listen_outside',
        label: 'Save your cash and tailgate on the plaza steps',
        effectsSummary: '+5 Happiness · +$0 Spent',
        apply: () => ({
          logText: 'Hearing the encore drift across the plaza with friends cost zero dollars and felt iconic.',
          statChanges: { happiness: 5, mentalHealth: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_teen_exam_burnout',
    lifeStages: ['adolescence'],
    cooldownYears: 3,
    weight: 70,
    categoryTag: 'Health & Academics',
    preconditions: { minAge: 14, maxAge: 17, requireEnrolled: true },
    title: 'Finals Week Exhaustion',
    body: 'Three AP exams sit back-to-back tomorrow morning and your eyes sting from staring at flashcards past 1 AM.',
    choices: [
      {
        id: 'sleep_eight_hours',
        label: 'Close the binder now and lock in seven hours of sleep',
        effectsSummary: '+6 Health · +6 Mental Health · Sharp mind',
        apply: () => ({
          logText: 'A rested brain recalled formulas faster than cramming until sunrise.',
          statChanges: { health: 6, mentalHealth: 6, smarts: 3 },
        }),
      },
      {
        id: 'energy_cram',
        label: 'Chug cold coffee and memorize every last diagram until dawn',
        effectsSummary: '+5 Smarts · -7 Health · -6 Mental Health',
        apply: () => ({
          logText: 'Hands shaking from caffeine, you still crushed the essay section.',
          statChanges: { smarts: 5, health: -7, mentalHealth: -6 },
        }),
      },
    ],
  },
  {
    id: 'evt_work_coworker_credit',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 78,
    categoryTag: 'Workplace Conflict',
    preconditions: { minAge: 20, careerTracks: ['Corporate', 'Tech & AI', 'Medical', 'Legal', 'Creative', 'Public Service'] },
    title: 'Coworker Claimed Your Project',
    body: 'During the quarterly executive review, your peer presents your cost-saving spreadsheet as their own idea.',
    choices: [
      {
        id: 'produce_receipts',
        label: 'Calmly open the shared edit history and reclaim credit',
        skillCheck: { stat: 'charisma', threshold: 52 },
        effectsSummary: '+6 Charisma · +4 Negotiation · Boss respect',
        apply: (state) => {
          if (state.stats.charisma >= 52 || state.skills.negotiation >= 30) {
            return {
              logText: 'Management checked the commit log immediately and promoted your ownership across the team.',
              statChanges: { charisma: 6, happiness: 8 },
              skillGain: { skill: 'negotiation', amount: 4 },
            };
          }
          return {
            logText: 'The meeting grew frosty, though leadership finally noted your half of the work.',
            statChanges: { mentalHealth: -5, charisma: 2 },
          };
        },
      },
      {
        id: 'confront_privately',
        label: 'Pull them aside right after and force a correction email',
        effectsSummary: '+4 Karma · +3 Mental Health',
        apply: () => ({
          logText: 'Caught off guard in private, they sent an awkward correction CC-ing your boss that afternoon.',
          statChanges: { karma: 4, mentalHealth: 3 },
        }),
      },
      {
        id: 'let_slide',
        label: 'Let it go to keep workplace peace',
        effectsSummary: '-7 Happiness · -5 Mental Health',
        apply: () => ({
          logText: 'Swallowing the slight festered for weeks while they pocketed praise for your work.',
          statChanges: { happiness: -7, mentalHealth: -5 },
        }),
      },
    ],
  },
  {
    id: 'evt_work_layoff_rumor',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 72,
    categoryTag: 'Career & Layoff Risk',
    preconditions: { minAge: 22, careerTracks: ['Corporate', 'Tech & AI', 'Creative', 'Trades', 'Medical', 'Legal', 'Public Service'] },
    title: 'Whispered Restructuring Memo',
    body: 'Consultants have been locking conference rooms all week. Whispers say a 15% layoff lands Friday morning.',
    choices: [
      {
        id: 'pitch_revenue_plan',
        label: 'Send a crisp two-page efficiency & revenue memo to leadership',
        effectsSummary: 'Smarts check · Protects role + $2,500 Bonus',
        apply: (state, rng) => {
          if (state.stats.smarts >= 58 || rng() > 0.45) {
            return {
              logText: 'Your memo landed straight on the VP’s desk—keeping you safe with a $2,500 retention bonus!',
              cashChange: 2500,
              statChanges: { happiness: 8, mentalHealth: 4 },
            };
          }
          return {
            logText: 'You kept your desk during cuts, though two close teammates received boxes.',
            statChanges: { mentalHealth: -6, happiness: -4 },
          };
        },
      },
      {
        id: 'polish_resume',
        label: 'Quietly send resumes to three rival firms tonight',
        effectsSummary: '+4 Negotiation · Backup safety net',
        apply: () => ({
          logText: 'Two recruiters called back within 48 hours, giving you instant peace of mind.',
          statChanges: { mentalHealth: 6, happiness: 3 },
          skillGain: { skill: 'negotiation', amount: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_work_promotion_offer',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 74,
    categoryTag: 'Career Promotion',
    preconditions: { minAge: 23, careerTracks: ['Corporate', 'Tech & AI', 'Medical', 'Legal', 'Trades', 'Public Service'] },
    title: 'Surprise Regional Lead Opening',
    body: 'A senior manager suddenly transferred overseas, leaving their high-stress regional desk wide open.',
    choices: [
      {
        id: 'accept_step_up',
        label: 'Step forward and accept the heavier workload',
        effectsSummary: '+$6,000 Bonus · +6 Charisma · -5 Mental Health',
        apply: () => ({
          logText: 'Leadership rewarded your boldness with an immediate $6,000 leadership stipend.',
          cashChange: 6000,
          statChanges: { charisma: 6, mentalHealth: -5, happiness: 7 },
        }),
      },
      {
        id: 'negotiate_flex',
        label: 'Request remote flexibility and clear support before agreeing',
        effectsSummary: '+$3,500 Stipend · +5 Mental Health',
        apply: () => ({
          logText: 'Setting realistic guardrails upfront landed extra budget and smoother quarters.',
          cashChange: 3500,
          statChanges: { mentalHealth: 5, happiness: 6 },
          skillGain: { skill: 'negotiation', amount: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_work_whistleblower_leak',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 9,
    weight: 56,
    categoryTag: 'Ethics & Law',
    preconditions: { minAge: 23, careerTracks: ['Corporate', 'Tech & AI', 'Medical', 'Legal', 'Public Service'] },
    title: 'Buried Safety Inspection Report',
    body: 'Archiving old folders, you discover management hid a faulty compliance test from regulators last quarter.',
    choices: [
      {
        id: 'report_regulator',
        label: 'File an anonymous report with the external safety board',
        effectsSummary: '+18 Karma · +8 Fame · +$4,000 Whistleblower Award',
        apply: () => ({
          logText: 'Investigators stepped in before anyone got hurt, and your tip earned a protected compliance reward.',
          cashChange: 4000,
          statChanges: { karma: 18, fame: 8, mentalHealth: -4 },
        }),
      },
      {
        id: 'bury_folder',
        label: 'Close the spreadsheet and pretend you never saw it',
        effectsSummary: '-14 Karma · +$3,000 Quiet Hush Bonus',
        apply: () => ({
          logText: 'Management rewarded your discretion silently, though sleepless nights followed.',
          cashChange: 3000,
          statChanges: { karma: -14, mentalHealth: -8 },
        }),
      },
    ],
  },
  {
    id: 'evt_work_office_romance',
    lifeStages: ['young_adulthood', 'adulthood'],
    cooldownYears: 6,
    weight: 60,
    categoryTag: 'Workplace Romance',
    preconditions: { minAge: 21, maxAge: 49, careerTracks: ['Corporate', 'Tech & AI', 'Creative', 'Medical', 'Legal'] },
    title: 'Late-Night Confessions by the Elevator',
    body: 'After staying late wrapping a client launch, an attractive coworker admits they have had a crush on you for months.',
    choices: [
      {
        id: 'dinner_date',
        label: 'Invite them for tapas downtown and see where it goes',
        effectsSummary: '+10 Happiness · +4 Charisma · HR gossip risk',
        apply: () => ({
          logText: 'Sparkling conversation stretched past midnight—even if office eyebrows raised on Monday.',
          cashChange: -95,
          statChanges: { happiness: 10, charisma: 4 },
        }),
      },
      {
        id: 'friendly_boundary',
        label: 'Keep things friendly and draw a clear professional line',
        effectsSummary: '+4 Karma · +5 Mental Health',
        apply: () => ({
          logText: 'Staying principled kept your team focused and drama-free.',
          statChanges: { karma: 4, mentalHealth: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_fame_paparazzi_ambush',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 78,
    categoryTag: 'Fame & Media',
    preconditions: { minAge: 18, careerTracks: ['Actor', 'Musician', 'Athlete', 'Politician', 'Model', 'Combat Sports'] },
    title: 'Flashbulbs Outside the Bistro',
    body: 'Three tabloid photographers block the sidewalk as you step out of dinner, shouting baiting questions.',
    choices: [
      {
        id: 'charming_soundbite',
        label: 'Flash a signature grin and drop a witty one-liner',
        effectsSummary: '+8 Fame · +5 Charisma · +4 Happiness',
        apply: () => ({
          logText: 'Your effortless clip went viral by breakfast, surging your social followers!',
          statChanges: { fame: 8, charisma: 5, happiness: 4 },
        }),
      },
      {
        id: 'shove_camera',
        label: 'Slap the nearest lens aside and storm into a cab',
        riskTag: 'Lawsuit / Fame Hit',
        effectsSummary: '-$4,500 Settlement · -8 Karma',
        apply: () => ({
          logText: 'The scuffle looped on morning TV and cost $4,500 to settle out of court.',
          cashChange: -4500,
          statChanges: { karma: -8, fame: 4, happiness: -8 },
        }),
      },
    ],
  },
  {
    id: 'evt_fame_brand_sponsorship',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 75,
    categoryTag: 'Fame Endorsement',
    preconditions: { minAge: 18, careerTracks: ['Actor', 'Musician', 'Athlete', 'Model', 'Entrepreneur', 'Combat Sports'] },
    title: 'Shady Energy Drink Sponsorship',
    body: 'A flashy beverage company offers $25,000 for a single weekend campaign—even though whispers say the drink fails lab tests.',
    choices: [
      {
        id: 'decline_integrity',
        label: 'Turn down the $25,000 to protect your credibility',
        effectsSummary: '+12 Karma · +5 Fame · Fan trust',
        apply: () => ({
          logText: 'Two weeks later the brand got recalled! Fans praised your integrity everywhere.',
          statChanges: { karma: 12, fame: 5, happiness: 6 },
        }),
      },
      {
        id: 'cash_check',
        label: 'Shoot the commercial and bank the $25,000 check',
        effectsSummary: '+$25,000 · -10 Karma · Backlash risk',
        apply: () => ({
          logText: 'Comment sections roasted your promo, though $25,000 cleared cleanly in checking.',
          cashChange: 25000,
          statChanges: { karma: -10, fame: -4, happiness: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_special_actor_audition',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 82,
    categoryTag: 'Actor Career',
    preconditions: { minAge: 18, careerTracks: ['Actor'] },
    title: 'Director Demands an Improvised Monologue',
    body: 'On set for a prestige thriller, the famed director throws out your script pages and yells "Action—make me believe it!"',
    choices: [
      {
        id: 'channel_emotion',
        label: 'Deliver a raw, tear-filled improvisation in one take',
        skillCheck: { stat: 'charisma', threshold: 62 },
        effectsSummary: '+12 Fame · +$14,000 Bonus or Retake',
        apply: (state) => {
          if (state.stats.charisma >= 62 || state.skills.acting >= 35) {
            return {
              logText: 'Dead silence on set—then thunderous applause! Critics singled out your scene nationwide.',
              cashChange: 14000,
              statChanges: { fame: 12, happiness: 10, charisma: 4 },
              skillGain: { skill: 'acting', amount: 8 },
            };
          }
          return {
            logText: 'You stumbled midway through the take, though the crew appreciated your bold swing.',
            statChanges: { mentalHealth: -3 },
            skillGain: { skill: 'acting', amount: 4 },
          };
        },
      },
      {
        id: 'stick_beats',
        label: 'Anchor cleanly to the core story beats',
        effectsSummary: '+5 Acting · +4 Fame',
        apply: () => ({
          logText: 'Reliable professionalism earned a quick nod and another callback next season.',
          statChanges: { fame: 4, happiness: 4 },
          skillGain: { skill: 'acting', amount: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_special_musician_label',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 82,
    categoryTag: 'Musician Career',
    preconditions: { minAge: 18, careerTracks: ['Musician'] },
    title: 'Late-Night Studio Master Contract',
    body: 'A major label offers an aggressive 360-degree record contract with $30,000 upfront—or you can self-release independently.',
    choices: [
      {
        id: 'stay_independent',
        label: 'Keep your masters and drop an indie streaming single',
        effectsSummary: '+10 Fame · +$9,000 Royalties · Full rights',
        apply: () => ({
          logText: 'Playlist algorithms caught fire! Keeping 100% of your masters paid off handsomely.',
          cashChange: 9000,
          statChanges: { fame: 10, happiness: 8 },
          skillGain: { skill: 'music', amount: 7 },
        }),
      },
      {
        id: 'sign_advance',
        label: 'Take the $30,000 major-label advance',
        effectsSummary: '+$30,000 · +12 Fame · -6 Mental Health',
        apply: () => ({
          logText: 'Billboard radio rotation sent your fame climbing while relentless tour deadlines drained you.',
          cashChange: 30000,
          statChanges: { fame: 12, mentalHealth: -6 },
          skillGain: { skill: 'music', amount: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_special_athlete_injury',
    lifeStages: ['young_adulthood', 'adulthood'],
    cooldownYears: 4,
    weight: 82,
    categoryTag: 'Pro Athlete Career',
    preconditions: { minAge: 18, careerTracks: ['Athlete', 'Combat Sports'] },
    title: 'Playoff Knee Strain Before Finals',
    body: 'Team trainers wrap ice around your throbbing knee minutes before the championship opener.',
    choices: [
      {
        id: 'play_through_pain',
        label: 'Strap on a heavy brace and compete anyway',
        riskTag: 'Injury Risk',
        effectsSummary: '+$18,000 Bonus · +10 Fame · -14 Health',
        apply: () => ({
          logText: 'You gritted through every quarter for a heroic win, though rehab took months.',
          cashChange: 18000,
          statChanges: { fame: 10, health: -14, happiness: 8 },
          skillGain: { skill: 'athletics', amount: 6 },
        }),
      },
      {
        id: 'rest_and_rehab',
        label: 'Follow medical advice and rest the joint cleanly',
        effectsSummary: '+8 Health · Longer career longevity',
        apply: () => ({
          logText: 'Missing one spotlight game saved your ligaments for five more prime seasons.',
          statChanges: { health: 8, mentalHealth: 4 },
        }),
      },
    ],
  },
  {
    id: 'evt_special_politician_debate',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 4,
    weight: 82,
    categoryTag: 'Politics & Debate',
    preconditions: { minAge: 24, careerTracks: ['Politician'] },
    title: 'Live Televised Town Hall Ambush',
    body: 'Your opponent springs an out-of-context quote on live national broadcast while two million viewers watch.',
    choices: [
      {
        id: 'fact_pivot',
        label: 'Cite local jobs data and pivot calmly back to families',
        skillCheck: { stat: 'charisma', threshold: 60 },
        effectsSummary: '+10 Fame · +6 Charisma · Poll surge',
        apply: (state) => {
          if (state.stats.charisma >= 60 || state.skills.negotiation >= 40) {
            return {
              logText: 'Calm mastery turned their ambush upside down—your approval rating jumped 9 points!',
              statChanges: { fame: 10, charisma: 6, happiness: 8 },
            };
          }
          return {
            logText: 'You muddled through the rebuttal, leaving commentators split.',
            statChanges: { mentalHealth: -4, fame: 3 },
          };
        },
      },
      {
        id: 'fire_back_hard',
        label: 'Attack their donor record on the spot',
        effectsSummary: '+12 Fame · -5 Karma · Polarizing clip',
        apply: () => ({
          logText: 'Cable clips replayed your fiery clash for 72 straight hours!',
          statChanges: { fame: 12, karma: -5, happiness: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_special_entrepreneur_pivot',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 80,
    categoryTag: 'Entrepreneurship',
    preconditions: { minAge: 18, careerTracks: ['Entrepreneur'] },
    title: 'Supply Chain Crunch & Angel Offer',
    body: 'Shipping costs doubled overnight, threatening quarterly margins—right as a rival offers to buy a minority stake.',
    choices: [
      {
        id: 'bootstrap_direct',
        label: 'Renegotiate directly with domestic suppliers and hold equity',
        effectsSummary: '+$14,000 Net Profit · +6 Negotiation',
        apply: () => ({
          logText: 'Flying out to close factory contracts face-to-face saved 28% on unit cost!',
          cashChange: 14000,
          statChanges: { smarts: 4, happiness: 8 },
          skillGain: { skill: 'negotiation', amount: 6 },
        }),
      },
      {
        id: 'take_angel_cash',
        label: 'Sell 10% equity for $45,000 breathing room',
        effectsSummary: '+$45,000 Cash · +6 Mental Health',
        apply: () => ({
          logText: 'Fresh capital kept payroll effortless and funded two new product launches.',
          cashChange: 45000,
          statChanges: { mentalHealth: 6, happiness: 6 },
        }),
      },
    ],
  },
  {
    id: 'evt_rel_cheating_temptation',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 6,
    weight: 66,
    categoryTag: 'Romance & Fidelity',
    preconditions: { minAge: 19, requireNpcRole: 'Partner' },
    title: 'Flirtatious Confidant After Hours',
    body: 'An alluring acquaintance invites you back to their loft for "just one nightcap," knowing full well you are dating {npc.name}.',
    choices: [
      {
        id: 'stay_loyal',
        label: 'Turn down the nightcap and head home to {npc.name}',
        effectsSummary: '+12 Karma · +12 Partner Relation',
        apply: () => ({
          logText: 'Staying faithful deepened your trust and left your conscience completely clear.',
          statChanges: { karma: 12, happiness: 5 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Stayed completely loyal and prioritized us',
            sentiment: 'positive',
            relationDelta: 12,
          },
        }),
      },
      {
        id: 'cheat_secretly',
        label: 'Cross the line and pray nobody finds out',
        riskTag: 'Relationship Ruin Risk',
        effectsSummary: '-18 Karma · High breakup risk',
        apply: (_state, rng) => {
          if (rng() < 0.65) {
            return {
              logText: 'Receipts surfaced two weeks later! {npc.name} was devastated and your bond shattered.',
              statChanges: { karma: -18, happiness: -14, mentalHealth: -10 },
              npcMemory: {
                npcRoleOrId: 'target',
                summary: 'Caught cheating on me behind my back',
                sentiment: 'negative',
                relationDelta: -55,
              },
            };
          }
          return {
            logText: 'You covered your tracks this time, though heavy guilt lingered at every dinner.',
            statChanges: { karma: -15, mentalHealth: -8 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_rel_anniversary_gift',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 5,
    weight: 70,
    categoryTag: 'Marriage & Romance',
    preconditions: { minAge: 21, requireNpcRole: 'Spouse' },
    title: 'Forgot the Anniversary Dinner?',
    body: 'Glancing at your calendar at 4 PM, you realize today marks another wedding anniversary with {npc.name}!',
    choices: [
      {
        id: 'book_fine_dining',
        label: 'Pull off a surprise candlelit dinner & bouquet ($450)',
        cost: 450,
        effectsSummary: '-$450 · +12 Happiness · +18 Spouse Relation',
        apply: (state) => {
          const spend = state.finance.cash >= 450 ? 450 : 0;
          return {
            logText: spend
              ? 'You pulled off a spontaneous candlelit reservation and made {npc.name} smile all night.'
              : 'You cooked a candlelit pasta dinner from scratch and read a handwritten note!',
            cashChange: -spend,
            statChanges: { happiness: 12, charisma: 3 },
            npcMemory: {
              npcRoleOrId: 'target',
              summary: 'Pulled off an unforgettable anniversary surprise',
              sentiment: 'positive',
              relationDelta: 18,
            },
          };
        },
      },
      {
        id: 'admit_busy',
        label: 'Admit you lost track of the date and promise Saturday',
        effectsSummary: '-6 Happiness · -10 Spouse Relation',
        apply: () => ({
          logText: '{npc.name} tried to mask the disappointment, leaving dinner painfully quiet.',
          statChanges: { happiness: -6, mentalHealth: -4 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Forgot our wedding anniversary',
            sentiment: 'negative',
            relationDelta: -10,
          },
        }),
      },
    ],
  },
  {
    id: 'evt_rel_sibling_loan',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 6,
    weight: 66,
    categoryTag: 'Family Relations',
    preconditions: { minAge: 20, requireNpcRole: 'Sibling' },
    title: 'Sibling Calls About Rent',
    body: '{npc.name} knocks sheepishly asking to borrow $1,800 until next month after a sudden car repair.',
    choices: [
      {
        id: 'lend_sibling',
        label: 'Transfer the $1,800 to help them bridge the month',
        cost: 1800,
        effectsSummary: '-$1,800 · +10 Karma · +20 Relation',
        apply: (state) => {
          if (state.finance.cash < 1800) {
            return {
              logText: 'You showed them your thin balance honestly and helped them sell old gear instead.',
              statChanges: { karma: 4 },
            };
          }
          return {
            logText: 'Relieved beyond words, {npc.name} hugged you tightly and repaid half already by year-end.',
            cashChange: -900,
            statChanges: { karma: 10, happiness: 6 },
            npcMemory: {
              npcRoleOrId: 'target',
              summary: 'Bailed me out when my car broke down',
              sentiment: 'positive',
              relationDelta: 20,
            },
          };
        },
      },
      {
        id: 'decline_loan',
        label: 'Say no firmly—family and loans never mix',
        effectsSummary: '-12 Relation · Keeps cash intact',
        apply: () => ({
          logText: 'You protected your budget, though holiday small talk grew stiff.',
          statChanges: { mentalHealth: -2 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Refused to lend a hand during a rough month',
            sentiment: 'negative',
            relationDelta: -12,
          },
        }),
      },
    ],
  },
  {
    id: 'evt_parent_toddler_tantrum',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 72,
    categoryTag: 'Parenting Dilemma',
    preconditions: { minAge: 20, requireNpcRole: 'Child' },
    title: 'Chaos in the Grocery Checkout',
    body: 'Exhausted before dinner, your child {npc.name} stages a full-volume protest right beside the candy rack.',
    choices: [
      {
        id: 'patient_calm',
        label: 'Kneel to eye level and talk them gently through deep breaths',
        effectsSummary: '+8 Karma · +10 Child Relation · -3 Mental Health',
        apply: () => ({
          logText: 'Patience paid off—within two minutes they calmed down and helped scan apples.',
          statChanges: { karma: 8, mentalHealth: -3, happiness: 6 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Showed patience instead of yelling when I got overwhelmed',
            sentiment: 'positive',
            relationDelta: 10,
          },
        }),
      },
      {
        id: 'bribe_candy',
        label: 'Toss a chocolate bar into the cart for instant quiet ($4)',
        effectsSummary: '-$4 · Quick peace · -3 Smarts',
        apply: () => ({
          logText: 'Instant silence—even if bedtimes later felt twice as energetic.',
          cashChange: -4,
          statChanges: { happiness: 3, mentalHealth: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_parent_teen_curfew',
    lifeStages: ['adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 64,
    categoryTag: 'Parenting',
    preconditions: { minAge: 34, requireNpcRole: 'Child' },
    title: 'Missed Midnight Curfew Call',
    body: '{npc.name} sneaks through the front hallway 90 minutes past curfew looking guilty.',
    choices: [
      {
        id: 'grounded_talk',
        label: 'Listen first, then assign weekend chores consistently',
        effectsSummary: '+6 Karma · +8 Child Relation · Firm boundary',
        apply: () => ({
          logText: 'Hearing them out while holding the rule taught real accountability.',
          statChanges: { karma: 6, mentalHealth: 2 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Was fair and listened after I broke curfew',
            sentiment: 'positive',
            relationDelta: 8,
          },
        }),
      },
      {
        id: 'yell_punish',
        label: 'Confiscate their phone for a month immediately',
        effectsSummary: '-12 Child Relation · -5 Happiness',
        apply: () => ({
          logText: 'Doors slammed upstairs, leaving tension simmering over breakfast.',
          statChanges: { happiness: -5, mentalHealth: -4 },
          npcMemory: {
            npcRoleOrId: 'target',
            summary: 'Screamed and took my phone for a whole month',
            sentiment: 'negative',
            relationDelta: -12,
          },
        }),
      },
    ],
  },
  {
    id: 'evt_pet_emergency_vet',
    lifeStages: ['childhood', 'adolescence', 'young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 5,
    weight: 70,
    categoryTag: 'Pet Care',
    preconditions: { minAge: 10 },
    title: 'Midnight Pet Urgent Care Scare',
    body: 'Your furry companion swallowed half a sock in the hallway, and the emergency vet quotes $850 for scoping.',
    choices: [
      {
        id: 'authorize_vet',
        label: 'Approve the $850 emergency procedure without hesitation',
        cost: 850,
        effectsSummary: '-$850 · +12 Karma · +10 Happiness',
        apply: (state) => {
          const paid = Math.min(state.finance.cash, 850);
          return {
            logText: 'The vet pulled the sock cleanly—your pet trotted out tail wagging by dawn!',
            cashChange: -paid,
            statChanges: { karma: 12, happiness: 10, mentalHealth: 4 },
          };
        },
      },
      {
        id: 'wait_until_morning',
        label: 'Monitor closely at home and wait for morning clinic hours',
        effectsSummary: '-$180 Checkup · Anxiety overnight',
        apply: () => ({
          logText: 'A tense sleepless night ended fine when the morning clinic cleared them.',
          cashChange: -180,
          statChanges: { mentalHealth: -6, happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_money_tax_audit',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 6,
    weight: 64,
    categoryTag: 'Finance & Tax Audit',
    preconditions: { minAge: 23 },
    title: 'Certified Revenue Audit Notice',
    body: 'A crisp government envelope claims inconsistencies in your prior deductions totaling $3,400 in back assessments.',
    choices: [
      {
        id: 'hire_cpa_fight',
        label: 'Hire an aggressive CPA ($700) to challenge every line',
        cost: 700,
        effectsSummary: '-$700 Fee · Smarts check saves $3,400',
        apply: (state, rng) => {
          if (state.stats.smarts >= 55 || rng() > 0.4) {
            return {
              logText: 'Your clean documentation wiped the entire assessment down to $0!',
              cashChange: -700,
              statChanges: { happiness: 6, mentalHealth: 5 },
            };
          }
          return {
            logText: 'The auditor trimmed penalties in half, leaving $1,700 due plus the CPA fee.',
            cashChange: -2400,
            statChanges: { happiness: -6 },
          };
        },
      },
      {
        id: 'settle_now',
        label: 'Pay the $3,400 assessment promptly to close the file',
        effectsSummary: '-$3,400 · +4 Karma · Instant peace',
        apply: () => ({
          logText: 'Writing the check stung, though walking out audit-free saved months of stress.',
          cashChange: -3400,
          statChanges: { karma: 4, mentalHealth: 3 },
        }),
      },
    ],
  },
  {
    id: 'evt_money_mystery_briefcase',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 12,
    weight: 54,
    categoryTag: 'Luck & Morality',
    preconditions: { minAge: 18 },
    title: 'Unclaimed Briefcase on the Train Bench',
    body: 'Nobody is around on the rainy station platform—and a heavy aluminum briefcase sits unlatched beside the pillar with $6,500 in neat bands.',
    choices: [
      {
        id: 'turn_lost_found',
        label: 'Hand it straight to the stationmaster with a receipt',
        effectsSummary: '+18 Karma · +$800 Finder Reward',
        apply: () => ({
          logText: 'A frantic small-business owner rushed back for payroll cash and pressed an $800 thank-you into your hand!',
          cashChange: 800,
          statChanges: { karma: 18, happiness: 10 },
        }),
      },
      {
        id: 'walk_home_cash',
        label: 'Shut the latches, catch the next train, and take the $6,500',
        riskTag: 'Karma / Police Risk',
        effectsSummary: '+$6,500 · -18 Karma',
        apply: () => ({
          logText: 'You vanished up the escalator with $6,500 cash—looking over your shoulder at every siren.',
          cashChange: 6500,
          statChanges: { karma: -18, mentalHealth: -8 },
        }),
      },
    ],
  },
  {
    id: 'evt_money_inheritance_windfall',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 15,
    weight: 52,
    categoryTag: 'Luck & Windfall',
    preconditions: { minAge: 21 },
    title: 'Letter from a Distant Great-Aunt’s Lawyer',
    body: 'An estate attorney tracks you down regarding an old family friend you used to send holiday cards to.',
    choices: [
      {
        id: 'accept_legacy',
        label: 'Sign the probate paperwork and honor her memory',
        effectsSummary: '+$16,000 Legacy · +8 Happiness',
        apply: () => ({
          logText: 'A quiet kindness from years ago returned as a $16,000 estate bequest!',
          cashChange: 16000,
          statChanges: { happiness: 10, mentalHealth: 5 },
        }),
      },
      {
        id: 'donate_half',
        label: 'Keep half and donate $8,000 to her favorite animal shelter',
        effectsSummary: '+$8,000 · +20 Karma · +10 Happiness',
        apply: () => ({
          logText: 'Dedicating a shelter plaque in her name brought tears to the attorney’s eyes.',
          cashChange: 8000,
          statChanges: { karma: 20, happiness: 12 },
        }),
      },
    ],
  },
  {
    id: 'evt_health_flu_outbreak',
    lifeStages: ['childhood', 'adolescence', 'young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 4,
    weight: 68,
    categoryTag: 'Health & Recovery',
    preconditions: { minAge: 7 },
    title: 'Nasty Winter Fever',
    body: 'A fierce seasonal bug sweeps through town, leaving you shivering with aching joints and a high fever.',
    choices: [
      {
        id: 'doctor_rest',
        label: 'Visit the clinic ($120) and stay in bed for four straight days',
        effectsSummary: '-$120 · Quick full recovery',
        apply: (state) => {
          const fee = state.age < 18 || state.country.healthcarePublic ? 25 : 120;
          return {
            logText: 'Antivirals, broth, and real rest knocked the fever right out cleanly.',
            cashChange: -fee,
            statChanges: { health: 4, mentalHealth: 2 },
          };
        },
      },
      {
        id: 'power_through',
        label: 'Gulp painkillers and keep grinding through your schedule',
        effectsSummary: '-12 Health · -6 Happiness',
        apply: () => ({
          logText: 'Pushing through turned a four-day bug into a lingering three-week cough.',
          statChanges: { health: -12, happiness: -6 },
        }),
      },
    ],
  },
  {
    id: 'evt_health_sports_sprain',
    lifeStages: ['adolescence', 'young_adulthood', 'adulthood'],
    cooldownYears: 5,
    weight: 62,
    categoryTag: 'Health & Athletics',
    preconditions: { minAge: 13, maxAge: 49 },
    title: 'Pickup Basketball Ankle Roll',
    body: 'Coming down awkwardly for a rebound on the neighborhood blacktop twists your ankle hard.',
    choices: [
      {
        id: 'physical_therapy',
        label: 'Do guided physical therapy drills ($250)',
        effectsSummary: '-$250 · +5 Health · +3 Athletics',
        apply: (state) => {
          const fee = state.age < 18 || state.country.healthcarePublic ? 40 : 250;
          return {
            logText: 'Rehab bands rebuilt stronger ligaments than before the injury.',
            cashChange: -fee,
            statChanges: { health: 5 },
            skillGain: { skill: 'athletics', amount: 3 },
          };
        },
      },
      {
        id: 'limp_it_off',
        label: 'Tape it tightly and limp on it for two weeks',
        effectsSummary: '-7 Health · -3 Looks',
        apply: () => ({
          logText: 'A stiff limp lingered whenever cold weather rolled in.',
          statChanges: { health: -7, happiness: -3 },
        }),
      },
    ],
  },
  {
    id: 'evt_luck_scratch_ticket',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 3,
    weight: 65,
    categoryTag: 'Luck & Chance',
    preconditions: { minAge: 18 },
    title: 'Lucky Change at the Corner Mart',
    body: 'The clerk hands back a crisp $20 bill in change right beside a glittering "Diamond Jubilee" scratch-off display.',
    choices: [
      {
        id: 'buy_three_cards',
        label: 'Spend $15 on three scratch-offs on a hunch',
        effectsSummary: '-$15 · High chance $0 or $750 Jackpot',
        apply: (state, rng) => {
          const karmaEdge = state.stats.karma >= 60 ? 0.1 : 0;
          if (rng() < 0.28 + karmaEdge) {
            return {
              logText: 'Triple diamonds matched across Row 2! You cashed out $750 right at the counter!',
              cashChange: 735,
              statChanges: { happiness: 10 },
            };
          }
          return {
            logText: 'Three dud foil cards in a row—lesson learned in ten seconds.',
            cashChange: -15,
            statChanges: { happiness: -2 },
          };
        },
      },
      {
        id: 'tip_clerk',
        label: 'Drop $5 in the local food bank jar and pocket the rest',
        effectsSummary: '+$10 Saved · +8 Karma',
        apply: () => ({
          logText: 'Walking out with kindness felt better than chasing cardboard odds.',
          cashChange: -5,
          statChanges: { karma: 8, happiness: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_crime_shady_fence',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 5,
    weight: 56,
    categoryTag: 'Crime & Temptation',
    preconditions: { minAge: 18 },
    title: 'Back-Alley Laptop Deal',
    body: 'A twitchy stranger in a parking garage whispers that a brand-new boxed $2,800 laptop is yours for $400 cash—no receipt.',
    choices: [
      {
        id: 'walk_straight',
        label: 'Refuse stolen goods and walk cleanly away',
        effectsSummary: '+8 Karma · Clean record',
        apply: () => ({
          logText: 'Later you saw police tape at that exact garage—you dodged a sting operation.',
          statChanges: { karma: 8, mentalHealth: 3 },
        }),
      },
      {
        id: 'buy_hot_laptop',
        label: 'Hand over $400 cash and take the box',
        riskTag: 'Stolen Property Arrest Risk',
        effectsSummary: '-$400 · Prison risk or Cheap flip',
        apply: (_state, rng) => {
          if (rng() < 0.45) {
            return {
              logText: 'Undercover detectives stepped out from behind the SUV! You caught 1 year for receiving stolen property.',
              cashChange: -400,
              statChanges: { karma: -15, happiness: -18 },
              prisonYears: 1,
            };
          }
          return {
            logText: 'You flipped the suspicious box elsewhere for $1,100 profit.',
            cashChange: 700,
            statChanges: { karma: -12, happiness: 4 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_midlife_career_mentor',
    lifeStages: ['middle_age'],
    cooldownYears: 5,
    weight: 70,
    categoryTag: 'Career & Leadership',
    preconditions: { minAge: 50, maxAge: 64 },
    title: 'Struggling Rookie at the Office',
    body: 'A bright young hire looks ready to quit after fumbling two messy client calls.',
    choices: [
      {
        id: 'coach_rookie',
        label: 'Spend Friday afternoon coaching them cleanly',
        effectsSummary: '+10 Karma · +6 Charisma · +8 Happiness',
        apply: () => ({
          logText: 'Your guidance flipped their confidence completely, earning deep loyalty across the office.',
          statChanges: { karma: 10, charisma: 6, happiness: 8 },
        }),
      },
      {
        id: 'focus_own_metrics',
        label: 'Stay hands-off and focus strictly on your own numbers',
        effectsSummary: '+2 Smarts · Unbothered',
        apply: () => ({
          logText: 'They transferred teams a month later while your metrics stayed tidy.',
          statChanges: { smarts: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_senior_grandchild_gift',
    lifeStages: ['elder'],
    cooldownYears: 5,
    weight: 74,
    categoryTag: 'Family Legacy',
    preconditions: { minAge: 65 },
    title: 'Young Relative’s First College Tuition Bill',
    body: 'A younger relative stops by with acceptance letters in hand—and $3,000 short on books and dorm fees.',
    choices: [
      {
        id: 'help_tuition',
        label: 'Write a $3,000 check toward their future',
        cost: 3000,
        effectsSummary: '-$3,000 · +16 Karma · +12 Happiness',
        apply: (state) => {
          const gift = Math.min(state.finance.cash, 3000);
          return {
            logText: gift >= 500
              ? `Seeing their eyes light up over a $${gift.toLocaleString()} check made every saved dollar worthwhile.`
              : 'You tucked $150 and handwritten wisdom inside a card they treasured.',
            cashChange: -gift,
            statChanges: { karma: 16, happiness: 12 },
          };
        },
      },
      {
        id: 'give_advice_only',
        label: 'Offer scholarship tips and warm encouragement instead',
        effectsSummary: '+4 Karma · Preserves retirement funds',
        apply: () => ({
          logText: 'They appreciated your practical advice on campus jobs and grants.',
          statChanges: { karma: 4, mentalHealth: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_senior_estate_attorney',
    lifeStages: ['elder'],
    cooldownYears: 8,
    weight: 68,
    categoryTag: 'Legacy & Estate',
    preconditions: { minAge: 68 },
    title: 'Updating Your Family Will',
    body: 'Your estate lawyer sits across the dining table asking if your current inheritance wishes match your heart.',
    choices: [
      {
        id: 'equal_fair_split',
        label: 'Ensure a fair, transparent split with clear keepsakes ($400)',
        effectsSummary: '-$400 · +10 Karma · +10 Mental Health',
        apply: () => ({
          logText: 'Settling every signature cleanly lifted a quiet weight off your shoulders.',
          cashChange: -400,
          statChanges: { karma: 10, mentalHealth: 10, happiness: 6 },
        }),
      },
      {
        id: 'charity_endowment',
        label: 'Leave a modest community endowment slice as well',
        effectsSummary: '+14 Karma · +8 Happiness',
        apply: () => ({
          logText: 'Knowing part of your life story keeps giving back felt deeply fulfilling.',
          statChanges: { karma: 14, happiness: 8 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_volunteer_storm',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 6,
    weight: 60,
    categoryTag: 'Community & Karma',
    preconditions: { minAge: 18 },
    title: 'Flash Flood Relief Call',
    body: 'Heavy rain flooded basements across the low-lying district, and local shelters need volunteers before nightfall.',
    choices: [
      {
        id: 'sandbag_crew',
        label: 'Pull on boots and stack sandbags all evening',
        effectsSummary: '+14 Karma · +4 Athletics · -4 Health',
        apply: () => ({
          logText: 'Sore shoulders, muddy jeans, and twelve neighborhood homes spared from water damage.',
          statChanges: { karma: 14, happiness: 8, health: -4 },
          skillGain: { skill: 'athletics', amount: 4 },
        }),
      },
      {
        id: 'donate_supplies',
        label: 'Drop off $300 in bottled water and blankets',
        effectsSummary: '-$300 · +10 Karma',
        apply: () => ({
          logText: 'Shelter coordinators unloaded your trunk with heartfelt thanks.',
          cashChange: -300,
          statChanges: { karma: 10, happiness: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_lost_passport',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 7,
    weight: 55,
    categoryTag: 'Travel Mishap',
    preconditions: { minAge: 18 },
    title: 'Missing Passport 48 Hours Before Takeoff',
    body: 'Checking your desk drawer before a long-planned getaway, your passport envelope is nowhere to be found.',
    choices: [
      {
        id: 'rush_agency',
        label: 'Queue at dawn at the emergency passport office ($220)',
        effectsSummary: '-$220 · Saves trip · +4 Happiness',
        apply: () => ({
          logText: 'Four hours in line got your crisp rush booklet printed right before boarding!',
          cashChange: -220,
          statChanges: { happiness: 6, mentalHealth: -3 },
        }),
      },
      {
        id: 'cancel_rebook',
        label: 'Postpone cleanly and enjoy a local staycation',
        effectsSummary: '+4 Mental Health · Saves cash',
        apply: () => ({
          logText: 'No airport sprints—just long mornings reading at neighborhood cafes.',
          statChanges: { mentalHealth: 4, happiness: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_dentist_crown',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 5,
    weight: 60,
    categoryTag: 'Health & Dental',
    preconditions: { minAge: 20 },
    title: 'Cracked Molar on an Almond',
    body: 'A sharp crunch mid-snack shoots a sudden bolt of pain down your jaw.',
    choices: [
      {
        id: 'get_crown',
        label: 'Get a proper ceramic crown fitted immediately ($650)',
        effectsSummary: '-$650 · +5 Health · +3 Looks',
        apply: (state) => {
          const fee = state.country.healthcarePublic || state.finance.insuranceHealth ? 120 : 650;
          return {
            logText: 'Quick dental care saved the nerve and kept your smile spotless.',
            cashChange: -fee,
            statChanges: { health: 5, looks: 3 },
          };
        },
      },
      {
        id: 'chew_other_side',
        label: 'Switch to soup and avoid the dentist for now',
        effectsSummary: '-8 Health · -5 Happiness',
        apply: () => ({
          logText: 'Cold drinks hurt for months until you finally caved.',
          statChanges: { health: -8, happiness: -5 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_freelance_rush',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 64,
    categoryTag: 'Money & Side Gig',
    preconditions: { minAge: 19, maxAge: 62 },
    title: 'Emergency Weekend Consulting Gig',
    body: 'An old colleague offers $2,400 flat if you can rescue a broken client deliverable before Monday morning.',
    choices: [
      {
        id: 'take_consulting',
        label: 'Lock in and crush the weekend rescue for $2,400',
        effectsSummary: '+$2,400 · -5 Mental Health · +4 Smarts',
        apply: () => ({
          logText: 'Two pot-of-coffee nights later, the client wired $2,400 within an hour.',
          cashChange: 2400,
          statChanges: { smarts: 4, mentalHealth: -5, happiness: 6 },
        }),
      },
      {
        id: 'refer_friend',
        label: 'Pass the lead cleanly to a friend who needs the work',
        effectsSummary: '+10 Karma · +4 Charisma',
        apply: () => ({
          logText: 'Your friend landed the client and owed you dinner for a year.',
          statChanges: { karma: 10, charisma: 4, happiness: 5 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_art_auction_find',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 8,
    weight: 54,
    categoryTag: 'Luck & Collectibles',
    preconditions: { minAge: 22 },
    title: 'Signed Sketch at the Flea Market',
    body: 'Buried behind old tennis rackets sits a framed watercolor with a faintly familiar modernist signature for $120.',
    choices: [
      {
        id: 'buy_haggle',
        label: 'Offer $90 cash and take it straight to an appraiser',
        effectsSummary: '-$90 · Appraised up to $4,200!',
        apply: (_state, rng) => {
          if (rng() > 0.45) {
            return {
              logText: 'Authentic mid-century study! A gallery collector snapped it up for $4,200!',
              cashChange: 4110,
              statChanges: { happiness: 14, smarts: 3 },
            };
          }
          return {
            logText: 'It turned out to be a charming student print—looks great over your sofa anyway.',
            cashChange: -90,
            statChanges: { happiness: 4 },
          };
        },
      },
      {
        id: 'leave_browse',
        label: 'Snap a photo and stroll past',
        effectsSummary: '+2 Mental Health',
        apply: () => ({
          logText: 'Enjoyed the sunny flea market without cluttering the hallway.',
          statChanges: { mentalHealth: 2 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_noisy_upstairs',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 60,
    categoryTag: 'City Living',
    preconditions: { minAge: 19, maxAge: 60 },
    title: 'Midnight Bass Thumping Upstairs',
    body: 'Three Tuesday nights in a row, your upstairs neighbor’s subwoofers rattle pictures off your wall past 1 AM.',
    choices: [
      {
        id: 'bring_cookies_chat',
        label: 'Knock kindly during daylight and swap phone numbers',
        effectsSummary: '+6 Karma · +4 Charisma · +6 Mental Health',
        apply: () => ({
          logText: 'Warm communication fixed the issue immediately—now they text ahead before hosting.',
          statChanges: { karma: 6, charisma: 4, mentalHealth: 6 },
        }),
      },
      {
        id: 'broomstick_ceiling',
        label: 'Pound the ceiling with a broom handle and crank speakers back',
        effectsSummary: '-6 Karma · -5 Mental Health',
        apply: () => ({
          logText: 'Passive-aggressive hallway glaring lasted all lease.',
          statChanges: { karma: -6, mentalHealth: -5, happiness: -3 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_blood_drive',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age'],
    cooldownYears: 4,
    weight: 62,
    categoryTag: 'Civic & Karma',
    preconditions: { minAge: 18, maxAge: 64 },
    title: 'Mobile Blood Drive Outside Work',
    body: 'Nurses set up a bright donation bus by the plaza offering free cookies and urgent community supply.',
    choices: [
      {
        id: 'donate_pint',
        label: 'Roll up your sleeve and donate a pint cleanly',
        effectsSummary: '+10 Karma · +5 Happiness · -2 Health briefly',
        apply: () => ({
          logText: 'Twenty minutes with an orange juice earned a badge saying your pint can help three patients.',
          statChanges: { karma: 10, happiness: 5, health: -2 },
        }),
      },
      {
        id: 'skip_needles',
        label: 'Hate needles—wave warmly and walk by',
        effectsSummary: 'No change',
        apply: () => ({
          logText: 'You picked up lunch around the block instead.',
        }),
      },
    ],
  },
  {
    id: 'evt_adult_identity_alert',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 6,
    weight: 58,
    categoryTag: 'Finance & Security',
    preconditions: { minAge: 21 },
    title: 'Fraud Alert on Your Bank App',
    body: 'A suspicious $950 electronics charge in another city pings your phone at breakfast.',
    choices: [
      {
        id: 'freeze_immediately',
        label: 'Lock the card immediately and dispute with fraud support',
        effectsSummary: '+4 Smarts · Full refund · Mild hassle',
        apply: () => ({
          logText: 'Bank security reversed the $950 within minutes and overnighted a fresh card.',
          statChanges: { smarts: 4, mentalHealth: 2 },
        }),
      },
      {
        id: 'delay_check',
        label: 'Assume it is a delayed restaurant hold and wait a week',
        effectsSummary: '-$950 Lost · -6 Mental Health',
        apply: () => ({
          logText: 'Waiting past the dispute window left you fighting months of paperwork to recover half.',
          cashChange: -950,
          statChanges: { mentalHealth: -6, happiness: -6 },
        }),
      },
    ],
  },
  {
    id: 'evt_adult_storm_tree_branch',
    lifeStages: ['adulthood', 'middle_age', 'elder'],
    cooldownYears: 6,
    weight: 56,
    categoryTag: 'Property & Luck',
    preconditions: { minAge: 26 },
    title: 'Oak Limb Crashed Across the Driveway',
    body: 'Overnight gale winds snapped a thick oak branch cleanly between the sidewalk and your roofline.',
    choices: [
      {
        id: 'hire_arborist',
        label: 'Hire an insured tree crew ($420) before afternoon winds pick up',
        effectsSummary: '-$420 · +3 Mental Health · Safe clear',
        apply: () => ({
          logText: 'Chainsaws cleared the yard cleanly before dinner and stacked neat firewood.',
          cashChange: -420,
          statChanges: { mentalHealth: 3, happiness: 2 },
        }),
      },
      {
        id: 'saw_yourself',
        label: 'Grab hand saws with a neighbor and chop it together',
        effectsSummary: '-$0 · +4 Athletics · +4 Karma',
        apply: (_state, rng) => {
          if (rng() < 0.25) {
            return {
              logText: 'A recoiling branch bruised your shoulder—though the driveway cleared!',
              statChanges: { health: -8, karma: 4 },
            };
          }
          return {
            logText: 'Sharing lemonade afterward turned yard work into a fun block hangout.',
            statChanges: { karma: 4, happiness: 5 },
            skillGain: { skill: 'athletics', amount: 4 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_adult_speeding_camera_flash',
    lifeStages: ['young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 4,
    weight: 58,
    categoryTag: 'Driving & Law',
    preconditions: { minAge: 18 },
    title: 'Red-Light Camera Flash Downtown',
    body: 'Trying to beat an amber intersection signal in heavy rain, a white strobe flashes across your windshield.',
    choices: [
      {
        id: 'pay_promptly',
        label: 'Pay the $140 municipal citation and ease off yellow lights',
        effectsSummary: '-$140 · +3 Karma · +3 Driving',
        apply: () => ({
          logText: 'Settling right away kept points off your insurance renewal.',
          cashChange: -140,
          statChanges: { karma: 3 },
          skillGain: { skill: 'driving', amount: 3 },
        }),
      },
      {
        id: 'dispute_timing',
        label: 'Request traffic timing logs and challenge the ticket',
        effectsSummary: '50% dismissed or $220 Fee',
        apply: (_state, rng) => {
          if (rng() > 0.45) {
            return {
              logText: 'City logs proved the yellow phase ran short—ticket thrown out completely!',
              statChanges: { happiness: 6, smarts: 2 },
            };
          }
          return {
            logText: 'The photo clearly caught your bumper past the line: $220 total.',
            cashChange: -220,
            statChanges: { happiness: -4 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_senior_scam_caller',
    lifeStages: ['middle_age', 'elder'],
    cooldownYears: 4,
    weight: 68,
    categoryTag: 'Financial Defense',
    preconditions: { minAge: 52 },
    title: 'Urgent "Grandchild Bail" Phone Call',
    body: 'A tearful voice claiming to be a distant relative begs you to wire $2,000 in gift cards immediately and keep it secret.',
    choices: [
      {
        id: 'hang_up_verify',
        label: 'Hang up calmly and call your family directly on saved numbers',
        effectsSummary: '+6 Smarts · Scam defeated · $2,000 saved',
        apply: () => ({
          logText: 'Your family was eating lunch safely at home—you reported the spoofed number right away.',
          statChanges: { smarts: 6, mentalHealth: 4, happiness: 5 },
        }),
      },
      {
        id: 'panic_send',
        label: 'Rush to buy $1,500 in cards out of pure worry',
        effectsSummary: '-$1,500 · -10 Happiness · -8 Mental Health',
        apply: (state) => {
          const loss = Math.min(state.finance.cash, 1500);
          return {
            logText: 'The moment the codes read aloud, the line clicked dead. An infuriating lesson.',
            cashChange: -loss,
            statChanges: { happiness: -10, mentalHealth: -8 },
          };
        },
      },
    ],
  },
  {
    id: 'evt_senior_art_class',
    lifeStages: ['middle_age', 'elder'],
    cooldownYears: 5,
    weight: 64,
    categoryTag: 'Golden Years Creative',
    preconditions: { minAge: 55 },
    title: 'Community Watercolor & Pottery Studio',
    body: 'Down at the rec center, an evening ceramics and watercolor workshop has two easels left open.',
    choices: [
      {
        id: 'join_studio',
        label: 'Sign up ($90) and spend Thursdays painting landscapes',
        effectsSummary: '-$90 · +10 Happiness · +8 Mental Health',
        apply: () => ({
          logText: 'Your living room wall soon hosted three proud framed watercolors.',
          cashChange: -90,
          statChanges: { happiness: 10, mentalHealth: 8, charisma: 3 },
        }),
      },
      {
        id: 'solo_park_sketch',
        label: 'Buy a $15 sketchbook and paint mornings in the park',
        effectsSummary: '-$15 · +7 Happiness · +5 Mental Health',
        apply: () => ({
          logText: 'Quiet morning sketches brought calm joy to every warm week.',
          cashChange: -15,
          statChanges: { happiness: 7, mentalHealth: 5 },
        }),
      },
    ],
  },
];

export function convertCustomModToStorylet(mod: CustomModStorylet): StoryletDefinition {
  return {
    id: `mod_${mod.id}`,
    lifeStages: ['childhood', 'adolescence', 'young_adulthood', 'adulthood', 'middle_age', 'elder'],
    cooldownYears: 20,
    weight: 85,
    categoryTag: 'Community Mod',
    preconditions: { minAge: mod.minAge, maxAge: mod.maxAge },
    title: mod.title,
    body: mod.body,
    trendHook: 'Community Mod Pack',
    choices: [
      {
        id: 'mod_a',
        label: mod.choiceALabel,
        effectsSummary: `${mod.choiceACash >= 0 ? `+$${mod.choiceACash}` : `-$${Math.abs(mod.choiceACash)}`} · ${mod.choiceASmarts >= 0 ? `+${mod.choiceASmarts}` : mod.choiceASmarts} Smarts`,
        apply: () => ({
          logText: mod.choiceAResult,
          cashChange: mod.choiceACash,
          statChanges: { smarts: mod.choiceASmarts },
        }),
      },
      {
        id: 'mod_b',
        label: mod.choiceBLabel,
        effectsSummary: `${mod.choiceBHappiness >= 0 ? `+${mod.choiceBHappiness}` : mod.choiceBHappiness} Happiness`,
        apply: () => ({
          logText: mod.choiceBResult,
          statChanges: { happiness: mod.choiceBHappiness },
        }),
      },
    ],
  };
}

function buildGuaranteedStageFallback(state: GameState): ActiveStorylet {
  if (state.prisonYearsLeft > 0) {
    return {
      storyletId: `fallback_prison_${state.age}`,
      title: 'Cellblock Time & Reflection',
      body: 'Inside the quiet hours of lockdown, you decide how to spend your energy this year.',
      categoryTag: 'Prison Routine',
      choices: [
        {
          id: 'prison_read',
          label: 'Read law books and nonfiction from the cart',
          effectsSummary: '+4 Smarts · +3 Mental Health',
          apply: () => ({
            logText: 'Hours in the prison library sharpened your mind for life after release.',
            statChanges: { smarts: 4, mentalHealth: 3 },
          }),
        },
        {
          id: 'prison_workout',
          label: 'Train pushups and calisthenics on your bunk floor',
          effectsSummary: '+4 Health · +4 Athletics',
          apply: () => ({
            logText: 'Disciplined bodyweight workouts kept your stamina strong behind bars.',
            statChanges: { health: 4, happiness: 2 },
            skillGain: { skill: 'athletics', amount: 4 },
          }),
        },
      ],
    };
  }

  const stage = getLifeStage(state.age);
  if (stage === 'infancy') {
    return {
      storyletId: `fallback_infancy_${state.age}`,
      title: 'Toddler Curiosity Hour',
      body: `With your parents unpacking groceries in ${state.city}, you spot two fascinating ways to spend the afternoon.`,
      categoryTag: 'Early Childhood',
      choices: [
        {
          id: 'explore_books',
          label: 'Flip through colorful animal picture books',
          effectsSummary: '+4 Smarts · +4 Happiness',
          apply: () => ({
            logText: 'You memorized half the animals before bedtime and giggled at every page.',
            statChanges: { smarts: 4, happiness: 4 },
          }),
        },
        {
          id: 'play_pots',
          label: 'Turn kitchen pots and spoons into a drum solo',
          effectsSummary: '+4 Happiness · +3 Charisma',
          apply: () => ({
            logText: 'Your joyful kitchen concert had the whole family clapping along.',
            statChanges: { happiness: 4, charisma: 3 },
          }),
        },
      ],
    };
  }

  if (stage === 'childhood' || stage === 'adolescence') {
    return {
      storyletId: `fallback_youth_${state.age}`,
      title: 'Saturday Afternoon Crossroads',
      body: `Classmates in ${state.city} are splitting into different plans after school. How do you spend your energy this year?`,
      categoryTag: stage === 'childhood' ? 'Childhood Choice' : 'Teen Crossroads',
      choices: [
        {
          id: 'study_craft',
          label: 'Dive deep into coding, reading, and skill practice',
          effectsSummary: '+5 Smarts · +4 Writing',
          apply: () => ({
            logText: 'Quiet focus after school put you ahead of the curve this semester.',
            statChanges: { smarts: 5, mentalHealth: 2 },
            skillGain: { skill: 'writing', amount: 4 },
          }),
        },
        {
          id: 'hang_friends',
          label: 'Hit the park and build memories with neighborhood friends',
          effectsSummary: '+5 Happiness · +4 Charisma · +3 Health',
          apply: () => ({
            logText: 'Pick-up games and long walks home filled the year with genuine laughter.',
            statChanges: { happiness: 5, charisma: 4, health: 3 },
          }),
        },
      ],
    };
  }

  return {
    storyletId: `fallback_adult_${state.age}`,
    title: 'Annual Crossroads in ' + state.city,
    body: `Another turning of the calendar brings a quiet moment to steer your priorities for the year ahead in ${state.city}.`,
    categoryTag: 'Life Choice',
    choices: [
      {
        id: 'invest_self',
        label: 'Invest the year into health, reflection, and discipline',
        effectsSummary: '+5 Health · +6 Mental Health · +3 Smarts',
        apply: () => ({
          logText: 'Consistent daily habits left you noticeably sharper and steadier.',
          statChanges: { health: 5, mentalHealth: 6, smarts: 3 },
        }),
      },
      {
        id: 'chase_opportunity',
        label: 'Network boldly across town and seek new upside',
        effectsSummary: '+5 Charisma · +5 Happiness · +$500 Side Gig',
        apply: () => ({
          logText: 'Putting yourself out there paid off with fresh connections and an unexpected $500 gig.',
          cashChange: 500,
          statChanges: { charisma: 5, happiness: 5 },
        }),
      },
    ],
  };
}

export function selectStoryletForTurn(
  state: GameState,
  rng: () => number,
  supernaturalMode: boolean,
  customMods: CustomModStorylet[],
  guaranteeSelection = true
): ActiveStorylet | null {
  const stage = getLifeStage(state.age);
  const inPrison = state.prisonYearsLeft > 0;
  const allStorylets = [...CORE_STORYLETS, ...customMods.map(convertCustomModToStorylet)];

  const candidates: { def: StoryletDefinition; targetNpc?: NpcCharacter }[] = [];
  const repeatableFallback: { def: StoryletDefinition; targetNpc?: NpcCharacter; lastUsed: number }[] = [];

  for (const def of allStorylets) {
    if (!def.lifeStages.includes(stage)) continue;

    const p = def.preconditions;
    const isPrisonStorylet = Boolean(p?.requirePrison);
    if (inPrison !== isPrisonStorylet) continue;

    let targetNpc: NpcCharacter | undefined;
    if (p) {
      if (p.minAge !== undefined && state.age < p.minAge) continue;
      if (p.maxAge !== undefined && state.age > p.maxAge) continue;
      if (p.flagsAll && !p.flagsAll.every((f) => state.flags.includes(f))) continue;
      if (p.flagsNone && p.flagsNone.some((f) => state.flags.includes(f))) continue;
      if (p.careerTracks && !p.careerTracks.includes(state.career.track)) continue;
      if (p.requireEnrolled && !state.education.enrolled) continue;
      if (p.requireSupernatural && !supernaturalMode) continue;
      if (p.requireTrendId && !state.world.activeTrends.some((t) => t.id === p.requireTrendId)) continue;
      if (p.requireNpcRole) {
        targetNpc = state.npcs.find((n) => n.alive && n.role === p.requireNpcRole);
        if (!targetNpc) continue;
      }
    }

    const lastUsed = state.storyletCooldowns[def.id];
    if (lastUsed !== undefined && state.age - lastUsed < def.cooldownYears) {
      // Keep non-unique storylets in a fallback pool so every year still offers an interactive decision
      if (def.cooldownYears < 90) {
        repeatableFallback.push({ def, targetNpc, lastUsed });
      }
      continue;
    }

    candidates.push({ def, targetNpc });
  }

  let pool = candidates;

  if (pool.length === 0) {
    if (!guaranteeSelection) return null;
    if (repeatableFallback.length > 0) {
      // Prefer the stalest repeatable storylets (never immediately back-to-back if avoidable)
      repeatableFallback.sort((a, b) => a.lastUsed - b.lastUsed);
      const oldestLastUsed = repeatableFallback[0].lastUsed;
      pool = repeatableFallback
        .filter((item) => item.lastUsed <= oldestLastUsed + 1)
        .map(({ def, targetNpc }) => ({ def, targetNpc }));
    } else {
      return buildGuaranteedStageFallback(state);
    }
  }

  if (!guaranteeSelection) {
    const quarterlyChance = state.age < 5 ? 0.25 : 0.34;
    if (rng() > quarterlyChance) return null;
  }

  const karmaBiasMultiplier = (def: StoryletDefinition): number => {
    const k = state.stats.karma;
    const tag = `${def.categoryTag} ${def.id}`.toLowerCase();
    const isGoodTag = /luck|karma|romance|family|bond|award|kindness|community|legacy|help/.test(tag);
    const isRiskTag = /crime|risk|audit|mischief|drama|trouble|temptation|underworld|conflict/.test(tag);
    if (k >= 65) {
      if (isGoodTag) return 1.22;
      if (isRiskTag) return 0.85;
    } else if (k <= 35) {
      if (isRiskTag) return 1.24;
      if (isGoodTag) return 0.84;
    }
    return 1.0;
  };

  const totalWeight = pool.reduce((sum, c) => sum + c.def.weight * karmaBiasMultiplier(c.def), 0);
  let roll = rng() * totalWeight;
  let picked = pool[0];
  for (const c of pool) {
    roll -= c.def.weight * karmaBiasMultiplier(c.def);
    if (roll <= 0) {
      picked = c;
      break;
    }
  }

  const body = picked.targetNpc
    ? picked.def.body.replace(/\{npc\.name\}/g, picked.targetNpc.name)
    : picked.def.body;

  return {
    storyletId: picked.def.id,
    title: picked.def.title,
    body,
    categoryTag: picked.def.categoryTag,
    memoryHook: picked.def.memoryHook,
    trendHook: picked.def.trendHook,
    targetNpcId: picked.targetNpc?.id,
    choices: picked.def.choices,
  };
}

export function generateAmbientTurnEvent(state: GameState, rng: () => number): { title: string; text: string; deltas?: Record<string, number> } {
  const stage = getLifeStage(state.age);
  const ambientByStage: Record<LifeStage, { title: string; text: string; deltas?: Record<string, number> }[]> = {
    infancy: [
      { title: 'First Steps & Curiosity', text: 'You stacked wooden blocks higher than the family dog and laughed all afternoon.', deltas: { happiness: 3, smarts: 2 } },
      { title: 'Pediatric Checkup', text: 'A routine checkup confirmed you are growing steadily on schedule.', deltas: { health: 2 } },
      { title: 'Picture Book Wonder', text: 'You pointed excitedly at illustrated planets and animals before bedtime.', deltas: { smarts: 3, happiness: 2 } },
      { title: 'Park Swing Afternoon', text: 'Fresh air and playground swings gave you rosy cheeks and endless giggles.', deltas: { health: 2, happiness: 4 } },
      { title: 'Family Dinner Chatter', text: 'You mimicked every word around the kitchen table with surprising clarity.', deltas: { charisma: 3 } },
    ],
    childhood: [
      { title: 'Rainy Afternoon Reading', text: 'You devoured two adventure paperbacks from the neighborhood library.', deltas: { smarts: 3, happiness: 2 } },
      { title: 'Neighborhood Bike Race', text: 'You raced down Elm Street with scraped knees and huge pride.', deltas: { health: 2, happiness: 4 } },
      { title: 'Backyard Fort Project', text: 'You engineered a weatherproof blanket-and-cardboard headquarters with friends.', deltas: { charisma: 2, smarts: 2 } },
      { title: 'Spelling Bee Practice', text: 'You memorized tricky vocabulary lists and impressed your teacher.', deltas: { smarts: 3 } },
      { title: 'Saturday Cartoon Marathon', text: 'A lazy morning with cereal and sketches gave your mind total rest.', deltas: { mentalHealth: 3, happiness: 3 } },
    ],
    adolescence: [
      { title: 'Late-Night Group Chat', text: 'High school rumors flew fast, teaching you who you can actually trust.', deltas: { charisma: 2, mentalHealth: -1 } },
      { title: 'Weekend Hobby Grind', text: 'You spent Saturdays sharpening your focus away from classroom drama.', deltas: { smarts: 2, happiness: 3 } },
      { title: 'School Assembly Debate', text: 'Speaking up during homeroom earned nods from teachers and peers alike.', deltas: { charisma: 3 } },
      { title: 'After-School Track Laps', text: 'Running laps cleared your head and built lasting stamina.', deltas: { health: 3, mentalHealth: 2 } },
      { title: 'Exam Prep Sprint', text: 'Late-night flashcards paid off when practice quiz scores jumped.', deltas: { smarts: 4, mentalHealth: -2 } },
    ],
    young_adulthood: [
      { title: 'City Hustle', text: 'Rent, coffee, and ambition kept your calendar packed from dawn to midnight.', deltas: { charisma: 2, mentalHealth: -2 } },
      { title: 'Networking Mixer', text: 'You exchanged contacts with ambitious peers over cheap sparkling water.', deltas: { charisma: 3 } },
      { title: 'Sunday Meal Prep', text: 'Cooking a week of lunches saved money and boosted your energy.', deltas: { health: 2, happiness: 2 } },
      { title: 'Side Project Weekend', text: 'You spent rainy hours experimenting with new ideas and portfolios.', deltas: { smarts: 3 } },
      { title: 'Late-Night Rooftop Talk', text: 'Long conversations about the future left you feeling grounded.', deltas: { mentalHealth: 3, happiness: 3 } },
    ],
    adulthood: [
      { title: 'Quiet Routine', text: 'Balancing errands, bills, and personal goals kept life moving at a steady clip.', deltas: { mentalHealth: 1 } },
      { title: 'Market Watch', text: 'Headlines about global interest rates sparked debates around the office.', deltas: { smarts: 1 } },
      { title: 'Weekend Farmers Market', text: 'Fresh produce and a long morning walk lifted your spirits.', deltas: { health: 2, happiness: 2 } },
      { title: 'Community Workshop', text: 'Helping a local club organize an event broadened your social circle.', deltas: { charisma: 2, karma: 2 } },
      { title: 'Deep Clean & Declutter', text: 'Clearing old boxes out of the closet made home feel calmer.', deltas: { mentalHealth: 3 } },
    ],
    middle_age: [
      { title: 'Annual Physical', text: 'Your doctor recommended more cardio and less midnight screen time.', deltas: { health: 1 } },
      { title: 'Old Album Night', text: 'Flipping through old photos reminded you how many chapters you have lived.', deltas: { happiness: 3 } },
      { title: 'Mentoring Younger Peers', text: 'Sharing hard-won lessons earned genuine respect from younger colleagues.', deltas: { charisma: 2, karma: 2 } },
      { title: 'Garden & Patio Upgrade', text: 'Spending a weekend outdoors in the sun felt unexpectedly restorative.', deltas: { mentalHealth: 3, happiness: 2 } },
      { title: 'Financial Checkup', text: 'Reviewing long-term accounts gave you clear perspective on retirement.', deltas: { smarts: 2 } },
    ],
    elder: [
      { title: 'Morning Tea & Sun', text: 'You watched the neighborhood wake up at your own unhurried pace.', deltas: { mentalHealth: 3, happiness: 2 } },
      { title: 'Sharing Wisdom', text: 'Younger neighbors asked for your perspective on patience and money.', deltas: { karma: 2, charisma: 1 } },
      { title: 'Botanical Stroll', text: 'Slow walks through the conservatory kept your joints nimble.', deltas: { health: 2, happiness: 2 } },
      { title: 'Memoir Notes', text: 'Jotting down family stories preserved memories for the next generation.', deltas: { smarts: 2, mentalHealth: 2 } },
      { title: 'Crossword & Coffee', text: 'Solving the Sunday puzzle before noon kept your mind razor-sharp.', deltas: { smarts: 3 } },
    ],
  };

  const pool = ambientByStage[stage];
  const lastTitle = state.journal[0]?.title;
  const filtered = pool.filter((e) => e.title !== lastTitle);
  return pickRandom(rng, filtered.length > 0 ? filtered : pool);
}

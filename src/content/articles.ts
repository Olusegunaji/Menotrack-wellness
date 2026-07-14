import { Ionicons } from '@expo/vector-icons';

export interface Article {
  id: string;
  title: string;
  category: string;
  icon: keyof typeof Ionicons.glyphMap;
  summary: string;
  body: string[];
}

export const LEARN_DISCLAIMER =
  'These articles are general educational information, not medical advice. Always talk with your doctor or a menopause specialist about your own symptoms and treatment options.';

export const ARTICLES: Article[] = [
  {
    id: 'stages-of-menopause',
    title: 'Understanding the Stages: Perimenopause, Menopause & Beyond',
    category: 'The Basics',
    icon: 'leaf-outline',
    summary: 'What each stage means and roughly how long it lasts.',
    body: [
      'Perimenopause is the transition leading up to menopause, when your ovaries gradually produce less estrogen. It can start in your late 30s to mid-40s and typically lasts 4–8 years, though it varies widely from person to person.',
      'Menopause itself is a single point in time: the day marking 12 full months since your last period. The average age in the U.S. is 51, but it can happen earlier or later.',
      'Postmenopause is everything after that point. Many symptoms — like hot flashes — gradually ease during this stage, though some, like vaginal dryness, can persist or even increase without treatment.',
      'Because hormone levels fluctuate unpredictably during perimenopause rather than declining smoothly, symptoms can come and go, change in intensity, or seem to disappear and then return. Tracking what you notice, day to day, is one of the best ways to spot your own patterns and share them with a doctor.',
    ],
  },
  {
    id: 'what-is-a-hot-flash',
    title: "What's Actually Happening During a Hot Flash",
    category: 'Symptoms',
    icon: 'flame-outline',
    summary: 'The science behind sudden heat, sweating, and flushing.',
    body: [
      'A hot flash is a sudden feeling of intense heat, often in the face, neck, and chest, sometimes with sweating, a racing heart, or flushed skin. It usually lasts one to five minutes.',
      "It's believed to be caused by declining and fluctuating estrogen affecting your hypothalamus — the part of your brain that regulates body temperature. Your internal thermostat becomes more sensitive, so small changes in body temperature can trigger an exaggerated cooling response: blood vessels near the skin dilate and you sweat, even though your core temperature barely moved.",
      "Common triggers include caffeine, alcohol, spicy food, stress, warm rooms, and tight clothing — though many people never identify a clear trigger at all, and that's completely normal too.",
      'Night sweats are simply hot flashes that happen while you sleep. Logging when yours happen — and any notes about what you ate, drank, or felt beforehand — can help you and your doctor spot patterns worth addressing.',
    ],
  },
  {
    id: 'hrt-options-explained',
    title: 'HRT Options, Explained Simply',
    category: 'Treatment',
    icon: 'medkit-outline',
    summary: 'A plain-language overview of hormone replacement therapy choices.',
    body: [
      'Hormone replacement therapy (HRT), also called menopausal hormone therapy, replaces the estrogen (and often progesterone) your body is producing less of. It is one of the most effective treatments for hot flashes, night sweats, and vaginal dryness.',
      'Estrogen-only therapy is generally prescribed for people who have had a hysterectomy. If you still have a uterus, estrogen is usually combined with progesterone (or a progestin), which protects the uterine lining.',
      'HRT comes in several forms: pills, skin patches, gels, sprays, and vaginal creams/rings/tablets for localized symptoms like dryness. Patches and gels deliver hormones through the skin, which some people prefer because it bypasses the liver.',
      'Like any medication, HRT has benefits and risks that depend on your age, time since menopause, personal and family health history, and the type/dose used. This is a decision to make together with your doctor — this article is just a starting point for that conversation.',
      "If you're on HRT, logging your dose times alongside your symptoms in MenoTrack can help you and your doctor see whether your symptoms track with your dosing schedule.",
    ],
  },
  {
    id: 'sleep-and-night-sweats',
    title: 'Reclaiming Sleep During Menopause',
    category: 'Sleep',
    icon: 'moon-outline',
    summary: 'Why sleep gets harder, and practical ways to improve it.',
    body: [
      'Sleep disruption during perimenopause and menopause has a few causes layered on top of each other: night sweats that wake you up, anxiety or racing thoughts, and hormonal shifts that can independently affect sleep architecture — even without a single night sweat.',
      'A cooler bedroom (60–67°F / 15–19°C), moisture-wicking sleepwear, and a fan or cooling pillow can reduce how disruptive night sweats feel even if they still happen.',
      'Keeping a consistent sleep and wake time, limiting caffeine after midday, and dimming screens an hour before bed all help regulate your circadian rhythm, which can otherwise be extra sensitive during this transition.',
      'If poor sleep is affecting your daily life, it is worth raising with your doctor — treating night sweats directly (through HRT or other options) often improves sleep quality even more than sleep habits alone.',
    ],
  },
  {
    id: 'managing-brain-fog',
    title: 'Brain Fog Is Real — Here\'s What Helps',
    category: 'Symptoms',
    icon: 'cloud-outline',
    summary: 'Why concentration and memory can feel harder, and what helps.',
    body: [
      "Many people notice trouble concentrating, finding words, or remembering small things during perimenopause. This 'brain fog' is a recognized, temporary symptom linked to fluctuating estrogen, which plays a role in memory and cognitive processing — it is not a sign of a more serious cognitive decline.",
      'Poor sleep and stress can both worsen brain fog, so improving those often helps indirectly. Regular physical activity, even a daily walk, has also been shown to support cognitive function during this transition.',
      'Simple external supports — writing things down, using calendar reminders, breaking tasks into smaller steps — can reduce the day-to-day friction while your body adjusts.',
      'For most people, brain fog eases in postmenopause. If it feels severe or is significantly interfering with work or daily life, it is worth discussing with your doctor to rule out other causes.',
    ],
  },
  {
    id: 'exercise-and-bone-health',
    title: 'Exercise & Bone Health After 40',
    category: 'Lifestyle',
    icon: 'body-outline',
    summary: 'Why movement matters more during this transition.',
    body: [
      'Declining estrogen accelerates bone density loss, which is why bone health becomes especially important from perimenopause onward. Weight-bearing exercise — walking, dancing, hiking, or strength training — helps slow that loss.',
      'Strength training two to three times a week also helps offset the gradual loss of muscle mass that comes with age, which in turn supports metabolism, balance, and joint stability.',
      'Low-impact activities like swimming, yoga, or cycling are great for cardiovascular health and joint-friendly movement if you are dealing with joint or muscle aches — a very common symptom during this transition.',
      'If you have not been active recently, start small and build gradually. Talk with your doctor before starting a new exercise routine, especially if you have existing joint or heart concerns.',
    ],
  },
  {
    id: 'nutrition-basics',
    title: 'Eating Well Through the Transition',
    category: 'Lifestyle',
    icon: 'nutrition-outline',
    summary: 'Nutrition habits that support hormones, bones, and mood.',
    body: [
      'Calcium and vitamin D become especially important as bone density naturally declines — dairy, leafy greens, fortified foods, and safe sun exposure all help, alongside supplements if your doctor recommends them.',
      'Some people find that reducing caffeine, alcohol, and spicy foods lessens the frequency or intensity of hot flashes, though this varies a lot from person to person — tracking your own logs can help you notice if this applies to you.',
      'Protein at each meal supports the muscle mass that naturally declines with age, and fiber-rich whole foods support digestion and heart health, which becomes a bigger factor in overall wellbeing after menopause.',
      'Staying well-hydrated can also help with hot flashes, headaches, and general energy levels — small, consistent habits tend to matter more here than any single "superfood."',
    ],
  },
  {
    id: 'when-to-see-a-doctor',
    title: 'When to Talk to a Doctor',
    category: 'The Basics',
    icon: 'call-outline',
    summary: 'Signs worth bringing up, and how to prepare for the visit.',
    body: [
      "There's no need to wait until symptoms feel unbearable — any menopause-related symptom that affects your quality of life is worth discussing with a doctor, ideally one with menopause experience (a certified menopause practitioner, if available near you).",
      'Certain symptoms deserve prompter attention: unusually heavy bleeding, bleeding after 12 months without a period, chest pain, severe mood changes, or a racing/irregular heartbeat that feels new or alarming.',
      "Bring your MenoTrack log (or the exported PDF report from Settings) to your appointment. Concrete data — how often symptoms happen, how severe they are, and any patterns you've noticed — helps your doctor understand your experience faster than memory alone usually allows.",
      "Treatment isn't one-size-fits-all. If a first approach doesn't work well for you, that's normal — it often takes some adjustment to find what helps most.",
    ],
  },
];

export function getArticle(id: string): Article | undefined {
  return ARTICLES.find((a) => a.id === id);
}

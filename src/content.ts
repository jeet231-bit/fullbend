/**
 * All the words, prices, people and hours on the site.
 * Fullbend, its staff and its details are fictional.
 */

export const site = {
  name: 'Fullbend',
  city: 'Austin, Texas',
  timeZone: 'America/Chicago',
  email: 'hello@fullbend.example',
  author: 'Jeet Panchaal',
  authorUrl: 'https://jeet-panchaal-portfolio.web.app',
  /** Used for share images and canonical links. Update if the address changes. */
  url: 'https://fullbend.vercel.app',
};

export interface PageMeta {
  path: string;
  title: string;
  description: string;
}

export const pages: PageMeta[] = [
  { path: '/', title: 'Fullbend | Physical therapy in Austin (concept site)', description: 'Fullbend is a concept physical therapy and wellness clinic in Austin, Texas. See what we treat, meet the team and try the booking flow.' },
  { path: '/services', title: 'Services and prices | Fullbend', description: 'Physical therapy, running rehab, dry needling, massage and Pilates, with the length and self-pay price of every visit.' },
  { path: '/team', title: 'Meet the team | Fullbend', description: 'Three physical therapists, a massage therapist and a Pilates instructor. See what each one treats and which days they work.' },
  { path: '/book', title: 'Book a visit | Fullbend', description: 'Choose a service, a practitioner and an open time. You can reschedule or cancel from the confirmation screen.' },
  { path: '/intake', title: 'New patient form | Fullbend', description: 'A five-minute form covering your health history, your pain and your goals, to fill in before your first visit.' },
  { path: '/faq', title: 'Common questions | Fullbend', description: 'Referrals, insurance, HSA cards, what to wear, late arrivals and cancellations, answered in plain words.' },
  { path: '/contact', title: 'Hours and location | Fullbend', description: 'Opening hours in Central Time, how to find the clinic and how to get in touch. All contact details are fictional.' },
];

export const notFoundMeta: PageMeta = {
  path: '/404',
  title: 'Page not found | Fullbend',
  description: 'There is no page at this address.',
};

export type ServiceId = 'evaluation' | 'follow-up' | 'running' | 'post-op' | 'needling' | 'massage' | 'prenatal' | 'pilates';
export type PractitionerId = 'wren' | 'marcus' | 'priya' | 'eli' | 'june';

export interface Service {
  id: ServiceId;
  name: string;
  group: 'Physical therapy' | 'Recovery and wellness';
  minutes: 30 | 60;
  price: number;
  line: string;
  detail: string;
}

export const services: Service[] = [
  { id: 'evaluation', name: 'First visit and evaluation', group: 'Physical therapy', minutes: 60, price: 185, line: 'Start here if you are new or have a new injury.', detail: 'We take your history, test how the joint moves and loads, begin treatment, and send you home with a plan you can read in two minutes.' },
  { id: 'follow-up', name: 'Follow-up visit', group: 'Physical therapy', minutes: 60, price: 135, line: 'For patients already working through a plan.', detail: 'Hands-on work, a retest of the movement that bothers you, and the next step in your exercises.' },
  { id: 'running', name: 'Running gait and rehab', group: 'Physical therapy', minutes: 60, price: 165, line: 'For knees, shins and hips that complain by mile three.', detail: 'We film you on the treadmill, go through the footage with you, and change one or two things at a time.' },
  { id: 'post-op', name: 'Post-surgery rehab', group: 'Physical therapy', minutes: 60, price: 165, line: 'ACL, meniscus, rotator cuff, hip and knee replacement.', detail: "We follow your surgeon's protocol, measure your range at every visit, and share the numbers with your surgical team." },
  { id: 'prenatal', name: 'Prenatal and postpartum care', group: 'Physical therapy', minutes: 60, price: 155, line: 'Back, hip and pelvic floor care before and after birth.', detail: 'A private room and an unhurried pace. Bring the baby if that makes the visit possible.' },
  { id: 'needling', name: 'Dry needling', group: 'Recovery and wellness', minutes: 30, price: 85, line: 'For stubborn, knotted muscle.', detail: 'Thin needles placed into tight muscle by a trained physical therapist. Expect a twitch, then a day of soreness.' },
  { id: 'massage', name: 'Sports massage', group: 'Recovery and wellness', minutes: 60, price: 120, line: 'Deep work for heavy training weeks.', detail: 'Focused on one or two areas you choose. Best booked at least two days before a race.' },
  { id: 'pilates', name: 'One-on-one Pilates', group: 'Recovery and wellness', minutes: 60, price: 110, line: 'Strength on the reformer, at your pace.', detail: 'A good next step when therapy ends and you want to keep the strength you built.' },
];

/** Minutes after midnight, [start, end]. Keys are days of the week, Sunday = 0. */
export type WeekHours = Partial<Record<number, [number, number]>>;
const h = (hour: number, min = 0) => hour * 60 + min;

export const clinicHours: WeekHours = {
  1: [h(7), h(19)], 2: [h(7), h(19)], 3: [h(7), h(19)], 4: [h(7), h(19)], 5: [h(7), h(17)], 6: [h(8), h(13)],
};

export interface Practitioner {
  id: PractitionerId;
  name: string;
  first: string;
  role: string;
  focus: string;
  bio: string;
  services: ServiceId[];
  hours: WeekHours;
  /** Start of the one-hour lunch break. */
  lunch: number;
  pose: 'run' | 'reach' | 'squat' | 'fold' | 'plank';
  background: 'sage' | 'stone' | 'mist' | 'moss' | 'petrol';
}

export const team: Practitioner[] = [
  { id: 'wren', name: 'Wren Hallowell, PT, DPT', first: 'Wren', role: 'Physical therapist, clinic lead', focus: 'Knees, hips and runners', bio: 'Runs the Lady Bird Lake loop most mornings and has an opinion about your shoes. Sees most of our ACL and marathon patients.', services: ['evaluation', 'follow-up', 'running', 'post-op', 'needling'], hours: { 1: [h(7), h(15)], 2: [h(7), h(15)], 3: [h(7), h(15)], 4: [h(7), h(15)], 6: [h(8), h(13)] }, lunch: h(11), pose: 'run', background: 'sage' },
  { id: 'marcus', name: 'Marcus Adebanjo-Cole, PT, DPT', first: 'Marcus', role: 'Physical therapist', focus: 'Shoulders, necks and lifters', bio: 'Spent six years with overhead athletes. Will ask to see your bench press before telling you to stop benching.', services: ['evaluation', 'follow-up', 'post-op', 'needling'], hours: { 1: [h(11), h(19)], 2: [h(11), h(19)], 3: [h(11), h(19)], 4: [h(11), h(19)], 5: [h(9), h(17)] }, lunch: h(14), pose: 'reach', background: 'stone' },
  { id: 'priya', name: 'Priya Vantakal, PT, DPT', first: 'Priya', role: 'Physical therapist', focus: 'Prenatal, postpartum and backs', bio: 'Explains pelvic floor care without euphemisms. Keeps a basket of toys and a very quiet white noise machine.', services: ['evaluation', 'follow-up', 'prenatal'], hours: { 2: [h(8), h(16)], 3: [h(8), h(16)], 4: [h(8), h(16)], 5: [h(8), h(16)] }, lunch: h(12), pose: 'squat', background: 'mist' },
  { id: 'eli', name: 'Eli Montrose-Vega, LMT', first: 'Eli', role: 'Licensed massage therapist', focus: 'Calves, backs and race weeks', bio: 'Works slowly and checks the pressure often. Busiest in the two weeks around the Austin marathon.', services: ['massage'], hours: { 3: [h(11), h(19)], 4: [h(11), h(19)], 5: [h(9), h(17)], 6: [h(8), h(13)] }, lunch: h(14), pose: 'fold', background: 'moss' },
  { id: 'june', name: 'June Takemori, PTA', first: 'June', role: 'Pilates instructor and PT assistant', focus: 'Strength after therapy', bio: 'Former dancer who came back from two ankle surgeries. Counts reps out loud and never loses track.', services: ['pilates'], hours: { 1: [h(9), h(17)], 2: [h(9), h(17)], 4: [h(9), h(17)], 6: [h(8), h(13)] }, lunch: h(12), pose: 'plank', background: 'petrol' },
];

export interface Region {
  id: string;
  name: string;
  feels: string;
  plan: string;
  service: ServiceId;
  who: PractitionerId;
}

export const regions: Region[] = [
  { id: 'knee', name: 'Knee', feels: 'It aches on stairs, or you no longer trust it to hold you.', plan: 'We test how it bends under load, calm the irritation, then build the hip and thigh strength that takes pressure off the joint.', service: 'evaluation', who: 'wren' },
  { id: 'back', name: 'Back', feels: 'It locks up after sitting, or grabs when you pick something up.', plan: 'Most back pain settles with the right movement. We find the positions that ease yours and work outward from there.', service: 'evaluation', who: 'priya' },
  { id: 'shoulder', name: 'Shoulder', feels: 'It pinches when you reach overhead or roll over at night.', plan: 'We check the rotator cuff and how the shoulder blade moves, then reload the shoulder in the ranges that are ready for it.', service: 'evaluation', who: 'marcus' },
  { id: 'neck', name: 'Neck', feels: 'It is stiff by lunchtime, sometimes with a headache behind one eye.', plan: 'Hands-on work first, then short exercises you can do between calls. We will look at your desk setup from a photo.', service: 'evaluation', who: 'marcus' },
  { id: 'ankle', name: 'Ankle', feels: 'You rolled it months ago and it still feels loose on uneven ground.', plan: 'Balance and calf strength, retested every visit, until you can hop on it without thinking.', service: 'running', who: 'wren' },
];

/** The self-check in the knee tab. Stairs and rising from a chair need a bend of roughly 90 degrees. */
export const kneeCheck = {
  title: 'Bend it to where it starts to hurt',
  how: 'Drag the leg or the slider until it matches the point where your own knee starts to hurt.',
  limit: 90,
  service: 'evaluation' as ServiceId,
  who: 'wren' as PractitionerId,
  low: { title: 'Pain before 90° is worth a look', text: 'Stairs and getting out of a chair need about that much bend.' },
  high: { title: 'You have enough bend for stairs and chairs', text: 'If it still aches after a run or a long sit, tell us at a first visit and we will test it under load.' },
  note: 'A rough guide, not a diagnosis. If your knee is very swollen or cannot take your weight, see a doctor first.',
};

export const promises: { title: string; text: string }[] = [
  { title: 'The same therapist every time', text: 'Whoever evaluates you treats you. Nobody hands you to an aide halfway through or asks you to tell the story again.' },
  { title: 'Your progress is a number', text: 'We measure your joint at every visit and show you the reading. If it stalls for two visits, we change the plan.' },
  { title: 'The price is on the page', text: 'Every visit has one self-pay price, the same one you see when you book. No facility fee turns up a month later.' },
];

/** Invented for the concept, and labelled as samples on the page. */
export const trust: { value: string; label: string }[] = [
  { value: '12', label: 'years open in Austin' },
  { value: '5,200', label: 'patients treated' },
  { value: '8', label: 'visits to recovery, on average' },
  { value: '4.9', label: 'out of 5, from 640 patient ratings' },
];

/** One hour, in order. Matches the answer in the questions page. */
export const firstVisit: { minutes: number; title: string; text: string }[] = [
  { minutes: 20, title: 'Questions and testing', text: 'You tell us what happened. We watch how the joint moves and find where it stops.' },
  { minutes: 30, title: 'Treatment', text: 'Hands-on work, then your first exercises, done together so you know how each one should feel.' },
  { minutes: 10, title: 'Your plan', text: 'What to do at home, how many visits to expect, and when to come back.' },
];

export const coverage = ['HSA and FSA cards accepted', 'Superbills for out-of-network insurance'];

export const faqs: { q: string; a: string }[] = [
  { q: "Do I need a doctor's referral?", a: 'Usually not to get started. Texas lets qualified physical therapists treat you without a referral for a limited number of business days. If you need care beyond that, we help you get one. Massage and Pilates never need a referral.' },
  { q: 'Do you take insurance?', a: 'We are self-pay, so you pay the listed price at your visit. We can give you an itemized receipt, called a superbill, to send to your insurer. Whether they pay you back depends on your out-of-network benefits, so check with them first.' },
  { q: 'Can I use my HSA or FSA card?', a: 'Yes for physical therapy and dry needling. Massage and Pilates may need a letter of medical necessity, depending on your plan.' },
  { q: 'What should I wear?', a: 'Something you can move in that lets us see the joint: shorts for knees and hips, a tank top for shoulders. For a running visit, bring the shoes you actually run in.' },
  { q: 'What happens at the first visit?', a: 'An hour with your therapist. Expect about 20 minutes of questions and testing, 30 minutes of treatment, and 10 minutes going through your plan. Fill in the new patient form beforehand and you skip the clipboard.' },
  { q: 'How many visits will I need?', a: 'It depends on the injury. A simple strain might take three or four visits, while recovery from surgery runs for months. You get an estimate at the end of your first visit.' },
  { q: 'What if I need to cancel?', a: 'Reschedule or cancel from your confirmation up to 24 hours ahead at no charge. Inside 24 hours the fee is $50, which we waive for illness and emergencies.' },
  { q: 'What if I am running late?', a: 'Come anyway. We will use the time that is left. If you are more than 20 minutes late we may need to find you another slot.' },
  { q: 'Is this a real clinic?', a: 'No. Fullbend is a concept site by Jeet Panchaal. The booking flow works so you can try it, but no appointment is made and nothing you type is sent anywhere.' },
];

export const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const serviceById = (id: string | null) => services.find(s => s.id === id);
export const practitionerById = (id: string | null) => team.find(p => p.id === id);
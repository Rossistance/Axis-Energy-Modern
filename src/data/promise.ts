/**
 * The promise (3 P's update, approved by the owner 2026-11-02): one brand line in three beats,
 * ten commitments (seven merged with the six cards, 2026-12-04), and the proof Axis will publish once it has the figures. Since 2026-11-20
 * each commitment's proof is written into its body, and the site no longer names it "The Axis
 * Promise" (owner, 2026-11-20).
 */
import { company } from '@data/company';
import { stateList } from '@lib/format';

/**
 * The brand line under "The Power of Partnership" on the home page, also the Why Axis header,
 * and the line that follows it in the hero (Ross, 2026-11-21). They replace the three-beat
 * promise "Built right. Energized on schedule. Performing for years.", whose third beat never
 * read right and repeated the diagram's "Performance built". Since 2026-12-02 (Ross) the line
 * and statement describe Axis as the one contract holder, not the doer of every task: engineering
 * and often construction and maintenance are subcontracted, and Axis answers for all of it.
 */
export const brandLine = 'Partners from the first drawing to the last service call.';
export const brandStatement = 'One contract. One company answering for the whole project.';

export interface Commitment {
  icon: string;
  title: string;
  /** The commitment, why it matters and the proof behind it, as one passage. */
  body: string;
  link?: { label: string; href: string };
}

const omArea = stateList(company.omStates);

export const commitments: Commitment[] = [
  // Ten commitments: the seven of the 3 P's update merged with Josh's six cards (Ross,
  // 2026-12-04). The three that overlapped (one accountable team, the 1910 backing, verified
  // quality at handover) are combined; Josh's crew, ownership and safety cards join as their own.
  {
    icon: 'lucide:user-check',
    title: 'One call, one accountable team',
    body: 'When solar, storage, microgrid and electrical work are split among separate contractors, the owner ends up managing the gaps between them. Axis holds one contract for engineering, procurement, construction and commissioning, a named project manager and superintendent stay with your project from notice to proceed through turnover, and you have their direct line. Our O&M teams keep the system running afterwards: that is how the five-site NCEMC solar and storage portfolio was built, and Axis O&M maintains it today.',
    link: { label: 'NCEMC portfolio', href: '/project/cooperative-solar-storage-portfolio/' },
  },
  {
    icon: 'lucide:calendar-check',
    title: 'No surprises',
    body: 'You get a weekly look-ahead schedule and photo report on every project, and change orders are priced and approved before the work, not after. Those same documented controls let us take over Hertford Solar, a stalled project, and carry it to commissioning.',
    link: { label: 'Hertford Solar', href: '/project/hertford-solar/' },
  },
  {
    icon: 'lucide:zap',
    title: 'We own energization',
    body: 'Medium-voltage work, the point of interconnection, cable testing and commissioning are done by our own electricians or our sister company White Electrical, or on larger jobs by electrical subcontractors under our management, so there is no hand-off at the step where projects most often stall. Our electrical roots go back to 1910, and VLF / Tan Delta cable testing is part of that work.',
    link: {
      label: 'Electrical infrastructure',
      href: '/services/electrical-infrastructure-and-commissioning/',
    },
  },
  {
    icon: 'lucide:shield-check',
    title: 'Backed, bonded and there at turnover',
    body: 'A schedule is only as strong as the company behind it, and owners usually learn that when a contractor runs short partway through. Axis is part of 1910 Legacy Enterprises, building across the Southeast since 1910, and that backing stands behind our payment and performance bonding, our procurement and the resources your project needs.',
  },
  {
    icon: 'lucide:clipboard-check',
    title: 'Quality you can verify at handover',
    body: 'On every Axis site an experienced superintendent works with the project manager to coordinate trade partners and oversee quality, from the first installation review through testing and commissioning, because defects that slip through surface later as lost production and warranty disputes. At handover you receive as-built drawings, test and commissioning reports and an infrared baseline of the array, the same testing discipline that restored Solar 55, a neglected 2.0 MWac plant.',
    link: { label: 'Solar 55', href: '/project/mount-olive-asset-recovery/' },
  },
  {
    icon: 'lucide:hard-hat',
    title: 'The right crew for your site and scale',
    body: 'A crew sized for someone else’s project is a risk on yours: too thin for a multi-site portfolio, too heavy for a working campus. Axis pairs its own project leadership and technical team with established engineering, equipment and construction partners, and matches the effort to each project’s scope, location and complexity, from a 1.5 MWdc campus microgrid to a 36.5 MWdc portfolio of seven sites built at the same time.',
  },
  {
    icon: 'lucide:users',
    title: 'Owners on your project, not just employees',
    body: 'Axis is 100% employee-owned through the 1910 Legacy Employee Ownership Plan, so everyone on your project shares in the company’s work and in the long-term relationship that follows. Ownership ties individual responsibility to shared success, and it shows in the care we take with our customers, our colleagues and the assets we build and maintain.',
  },
  {
    icon: 'lucide:hard-hat',
    title: 'Everyone home safe, and your operations keep running',
    body: 'An incident on your site puts people at risk and can shut down the operations around them. Axis treats safety as a responsibility from planning through completion, with careful work planning, qualified subcontractors, field oversight and close coordination around your existing operations and electrical systems. Our safety program is graded on Avetta, Veriforce and ISNetworld.',
    link: { label: 'Our safety program', href: '/why-axis/#safety' },
  },
  {
    icon: 'lucide:timer',
    title: 'A response to every request within 24 hours',
    body: `Tell us about a plant you own, or a problem with one, and we respond to your request ${company.responseTime}. Our O&M teams cover ${omArea}, and corrective maintenance and rapid response are part of every Axis O&M agreement, so fixing a fault does not wait on a new contract.`,
    link: { label: 'O&M services', href: '/om-and-technical-services/#corrective-maintenance' },
  },
  {
    icon: 'lucide:flag',
    title: 'We finish what we start, and what others started',
    body: 'If your contractor walks away, we step in, restore compliance and carry the project to energization. At Hertford Solar we took over at clearing and grading and delivered the plant through interconnection.',
    link: { label: 'Project Rescue', href: '/services/project-rescue/' },
  },
];

export interface ProofPoint {
  label: string;
  icon: string;
  /** The published figure. Points without one are left out of production builds. */
  value?: string;
  /** Who supplies the figure. */
  source: string;
}

/**
 * Proof to publish under By the numbers once the figures arrive. Safety rates are 1910 Legacy
 * Enterprises' consolidated figures, not Axis's own (owner, 2026-11-02: one injury at Axis's
 * headcount and hours would put its TRIR far out of line).
 */
export const proofPoints: ProofPoint[] = [
  {
    label: 'EMR, three-year average · 1910 Legacy Enterprises, consolidated',
    icon: 'lucide:hard-hat',
    source: 'Josh Butler / 1910 Legacy Safety',
  },
  {
    label: 'TRIR · 1910 Legacy Enterprises, consolidated',
    icon: 'lucide:activity',
    source: 'Josh Butler / 1910 Legacy Safety',
  },
  {
    label: 'Projects energized on the contract schedule',
    icon: 'lucide:calendar-check',
    source: 'Josh Butler',
  },
  { label: 'Repeat clients', icon: 'lucide:repeat', source: 'Josh Butler' },
];

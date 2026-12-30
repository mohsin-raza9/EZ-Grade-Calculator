import TextPage from '../../components/TextPage';
import { pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/about',
  'About Us | gradebench',
  'Learn about gradebench, a free set of grade and GPA calculators for students.'
);

const sections = [
  ['What we offer', 'You can calculate a weighted course grade, find the score you need on a final exam, and work out your college or high school GPA.'],
  ['Clear results', 'The grade calculator shows its formula and how much each assignment adds, so you can check the result yourself.'],
  ['No account needed', 'Your entries and calculation history are saved in your own browser.'],
  ['Know the limits', 'Schools use different grading scales and rounding rules. Our results are estimates and do not replace your official grades.'],
];

export default function AboutPage() {
  return (
    <TextPage
      title="About gradebench"
      intro="gradebench helps students understand where they stand and plan what comes next."
      sections={sections}
    />
  );
}

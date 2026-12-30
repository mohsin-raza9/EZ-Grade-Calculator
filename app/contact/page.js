import TextPage from '../../components/TextPage';
import { CONTACT_EMAIL, pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/contact',
  'Contact Us | gradebench',
  'Contact gradebench to report a calculation problem, ask a question or suggest a feature.'
);

const sections = [
  ['Report a problem', 'Tell us which calculator you used, the numbers you entered, the result you saw and the result you expected. A screenshot helps too.'],
  ['Suggest a feature', 'Tell us what you want to do and how it would help you plan your grades.'],
  ['Questions about your grades', 'We cannot see or change your official grades. Please contact your teacher or school about them.'],
  ['Protect your privacy', 'Please do not send passwords, student ID numbers or other sensitive information.'],
];

export default function ContactPage() {
  return (
    <TextPage
      title="Contact us"
      intro="Found a problem, have a question or want to suggest a feature? Send us an email."
      sections={sections}
    >
      <div className="mt-8 rounded-2xl bg-[#1b362d] p-6 text-white sm:p-8">
        <h2 className="text-sm font-semibold text-[#cbd7cf]">Email</h2>
        <a
          href={'mailto:' + CONTACT_EMAIL}
          className="mt-2 block break-words text-xl font-bold text-[#d9f7a1] underline sm:text-2xl"
        >
          {CONTACT_EMAIL}
        </a>
      </div>
    </TextPage>
  );
}

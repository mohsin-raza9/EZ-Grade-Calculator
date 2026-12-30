import TextPage from '../../components/TextPage';
import { CONTACT_EMAIL, UPDATED, pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/privacy-policy',
  'Privacy Policy | gradebench',
  'Read how gradebench handles your grades, browser storage, share links and contact emails.'
);

const sections = [
  ['Grades you enter', 'Calculations run in your browser. We do not send the grades you enter to our server.'],
  ['Browser storage', 'Your entries and up to 20 recent calculations per calculator are saved in local storage on your device. You can delete history on the page or remove everything by clearing your browser data. Other people using the same browser may be able to see them.'],
  ['Share links', 'A share link contains the grades and assignment names you entered. Anyone with the link can see them, so share it carefully.'],
  ['Technical data', 'Our hosting provider may process standard technical data, such as your IP address and browser type, to deliver and protect the site.'],
  ['Cookies, ads and analytics', 'We do not currently use advertising or analytics cookies. We will update this policy before that changes.'],
  ['Emails', 'If you email us, we receive your address and message and use them to respond.'],
  ['Changes', 'We may update this policy. The date at the top shows the latest version.'],
  ['Contact', 'For privacy questions, email ' + CONTACT_EMAIL + '.'],
];

export default function PrivacyPage() {
  return (
    <TextPage
      title="Privacy Policy"
      updated={UPDATED}
      intro="This policy explains what happens to your information when you use gradebench."
      sections={sections}
    />
  );
}

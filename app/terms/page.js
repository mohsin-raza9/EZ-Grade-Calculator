import TextPage from '../../components/TextPage';
import { CONTACT_EMAIL, UPDATED, pageMetadata } from '../../lib/site';

export const metadata = pageMetadata(
  '/terms',
  'Terms and Conditions | gradebench',
  'Read the terms for using the gradebench grade and GPA calculators.'
);

const sections = [
  ['Using the site', 'You may use the calculators for personal and educational purposes. Do not misuse, disrupt or try to gain unauthorized access to the site.'],
  ['Results are estimates', 'Results depend on the numbers you enter and the scale used. They are not official grades. Confirm important results with your school.'],
  ['Your responsibility', 'You are responsible for checking your entries and for decisions you make using the results.'],
  ['Availability', 'We may change or stop any part of the site, and we do not promise that it will always be available or free of errors.'],
  ['Our content', 'The site design, text and code belong to gradebench or its licensors unless stated otherwise.'],
  ['Liability', 'To the extent allowed by law, gradebench is not liable for losses resulting from use of the site or its results.'],
  ['Changes', 'We may update these terms. The date at the top shows the latest version.'],
  ['Contact', 'For questions about these terms, email ' + CONTACT_EMAIL + '.'],
];

export default function TermsPage() {
  return (
    <TextPage
      title="Terms and Conditions"
      updated={UPDATED}
      intro="By using gradebench, you agree to these terms."
      sections={sections}
    />
  );
}

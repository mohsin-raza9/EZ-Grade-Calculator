import SeoPage from '../components/SeoPage';
import { getMetadata } from '../lib/pages';

export const metadata = getMetadata('');

export default function Page() {
  return <SeoPage slug="" />;
}
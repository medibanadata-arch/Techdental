import { PageProvider } from '../../lib/inertia';
import Page from '../Pages/Sitemap/PublicIndex';

export default function Sitemap_PublicIndexPage({ page }: { page: any }) {
  return (
    <PageProvider page={page}>
      <Page {...page.props} />
    </PageProvider>
  );
}

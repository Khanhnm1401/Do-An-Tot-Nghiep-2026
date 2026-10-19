import { useParams } from 'react-router-dom';
import SearchPage from '../Search';

export default function CategoryPage() {
  const { slug } = useParams();
  return <SearchPage categorySlug={slug} />;
}

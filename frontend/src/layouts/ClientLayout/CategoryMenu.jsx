import { Grid, Menu } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { categoryApi } from '../../api/category.api';

const { useBreakpoint } = Grid;

export default function CategoryMenu() {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;

  const { data } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryApi.tree()).data,
  });

  if (isMobile) return null;

  const items = (data || []).map((c) => ({
    key: c.slug,
    label: c.name,
    children: (c.children || []).map((child) => ({
      key: child.slug,
      label: child.name,
    })),
  }));

  return (
    <div style={{ background: '#fff', borderBottom: '1px solid #eee' }}>
      <Menu
        mode="horizontal"
        items={[{ key: 'all', label: 'Tất cả sản phẩm' }, ...items]}
        onClick={({ key }) => {
          if (key === 'all') navigate('/search');
          else navigate(`/category/${key}`);
        }}
        style={{ maxWidth: 1200, margin: '0 auto', border: 'none' }}
      />
    </div>
  );
}

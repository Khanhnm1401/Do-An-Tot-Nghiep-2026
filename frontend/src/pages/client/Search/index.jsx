import { Select, Space, Spin, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { productApi } from '../../../api/product.api';
import ProductGrid from '../../../components/product/ProductGrid';

export default function SearchPage({ categorySlug }) {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'newest';

  const { data, isLoading } = useQuery({
    queryKey: ['products', categorySlug, q, sort],
    queryFn: async () =>
      (
        await productApi.list({
          q: q || undefined,
          category: categorySlug || undefined,
          sort,
          page: 1,
          limit: 20,
        })
      ).data,
  });

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }} wrap>
        <Typography.Title level={3} style={{ margin: 0 }}>
          {categorySlug ? `Danh mục: ${categorySlug}` : q ? `Kết quả: “${q}”` : 'Tất cả sản phẩm'}
        </Typography.Title>
        <Select
          value={sort}
          style={{ width: 180 }}
          onChange={(value) => {
            params.set('sort', value);
            setParams(params);
          }}
          options={[
            { value: 'newest', label: 'Mới nhất' },
            { value: 'bestseller', label: 'Bán chạy' },
            { value: 'price_asc', label: 'Giá tăng dần' },
            { value: 'price_desc', label: 'Giá giảm dần' },
          ]}
        />
      </Space>
      {isLoading ? <Spin /> : <ProductGrid products={data?.items || []} />}
    </div>
  );
}

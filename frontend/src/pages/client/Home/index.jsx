import { Typography, Spin, Carousel } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { homeApi } from '../../../api/home.api';
import ProductGrid from '../../../components/product/ProductGrid';

const { Title, Paragraph } = Typography;

function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 40 }}>
      <Title level={3} style={{ marginBottom: 16 }}>
        {title}
      </Title>
      {children}
    </section>
  );
}

export default function HomePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['home'],
    queryFn: async () => (await homeApi.get()).data,
  });

  if (isLoading) return <Spin size="large" style={{ display: 'block', margin: '80px auto' }} />;

  return (
    <div>
      <div
        style={{
          background: 'linear-gradient(135deg, #e8f2ec 0%, #f7f4ef 55%, #f3ebe2 100%)',
          borderRadius: 16,
          padding: '40px 28px',
          marginBottom: 32,
        }}
      >
        <Title style={{ marginBottom: 8, color: '#1f2a24' }}>GlowSkin Beauty</Title>
        <Paragraph style={{ fontSize: 16, maxWidth: 560, marginBottom: 0 }}>
          Mỹ phẩm & chăm sóc da chọn lọc. Khám phá sản phẩm phù hợp làn da của bạn.
        </Paragraph>
      </div>

      {data?.banners?.length > 0 && (
        <Carousel autoplay style={{ marginBottom: 32, borderRadius: 12, overflow: 'hidden' }}>
          {data.banners.map((b) => (
            <div key={b.id}>
              <img src={b.imageUrl} alt="banner" style={{ width: '100%', height: 280, objectFit: 'cover' }} />
            </div>
          ))}
        </Carousel>
      )}

      <Section title="Sản phẩm nổi bật">
        <ProductGrid products={data?.featured || []} />
      </Section>
      <Section title="Bán chạy">
        <ProductGrid products={data?.bestSellers || []} />
      </Section>
      <Section title="Hàng mới">
        <ProductGrid products={data?.newest || []} />
      </Section>
    </div>
  );
}

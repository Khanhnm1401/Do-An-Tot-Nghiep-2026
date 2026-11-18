import { Col, Row, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { colors } from '../../theme/tokens';
import { useAuthStore } from '../../stores/authStore';

const { Title, Text } = Typography;

const FOOTER_CATS = [
  { to: '/category/sua-rua-mat', label: 'Sữa rửa mặt' },
  { to: '/category/serum', label: 'Serum' },
  { to: '/category/kem-chong-nang', label: 'Kem chống nắng' },
  { to: '/category/duong-am', label: 'Dưỡng ẩm' },
  { to: '/category/cham-soc-toc', label: 'Chăm sóc tóc' },
  { to: '/category/body-bath', label: 'Body / Bath' },
  { to: '/category/makeup', label: 'Makeup' },
];

const DEMO_HOTLINE = '1900 1234';
const DEMO_EMAIL = 'hello@glowskin.vn';

export default function Footer() {
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin';

  const { data: settings } = useQuery({
    queryKey: ['settings-public'],
    queryFn: async () => (await axiosClient.get('/settings/public')).data,
    staleTime: 60_000,
  });

  const store = settings?.store_info || {};
  const hotline = store.hotline || DEMO_HOTLINE;
  const email = store.email || DEMO_EMAIL;
  const isDemoContact =
    hotline === DEMO_HOTLINE || email === DEMO_EMAIL || store.demoContact === true;

  return (
    <footer
      style={{
        background: colors.footer,
        color: '#F3E9E2',
        marginTop: 48,
        padding: '40px 0 24px',
      }}
    >
      <div className="gs-container">
        <Row gutter={[32, 28]}>
          <Col xs={24} sm={12} md={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: 12 }}>
              Hỗ trợ khách hàng
            </Title>
            <div style={{ lineHeight: 2, fontSize: 13, opacity: 0.9 }}>
              <div>
                Hotline:{' '}
                <a href={`tel:${String(hotline).replace(/\s/g, '')}`} className="gs-footer-link">
                  <strong>{hotline}</strong>
                </a>
                {isDemoContact && (
                  <Text style={{ color: '#F3E9E2', opacity: 0.65, fontSize: 11 }}>
                    {' '}
                    (demo)
                  </Text>
                )}
              </div>
              <div>
                Email:{' '}
                <a href={`mailto:${email}`} className="gs-footer-link">
                  {email}
                </a>
                {isDemoContact && (
                  <Text style={{ color: '#F3E9E2', opacity: 0.65, fontSize: 11 }}>
                    {' '}
                    (demo)
                  </Text>
                )}
              </div>
              <div>Giao hàng toàn quốc · COD / VietQR</div>
              <Link to="/policies/doi-tra" className="gs-footer-link" style={{ display: 'block' }}>
                Đổi trả trong 7 ngày
              </Link>
              <Link to="/policies/van-chuyen" className="gs-footer-link" style={{ display: 'block' }}>
                Chính sách vận chuyển
              </Link>
            </div>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: 12 }}>
              Về GlowSkin
            </Title>
            <div style={{ lineHeight: 2, fontSize: 13, opacity: 0.9 }}>
              <Link to="/" className="gs-footer-link" style={{ display: 'block' }}>
                Trang chủ
              </Link>
              <Link to="/search" className="gs-footer-link" style={{ display: 'block' }}>
                Tất cả sản phẩm
              </Link>
              <Link to="/brands" className="gs-footer-link" style={{ display: 'block' }}>
                Thương hiệu
              </Link>
              {user ? (
                <>
                  {isAdmin ? (
                    <Link to="/admin" className="gs-footer-link" style={{ display: 'block' }}>
                      Trang quản trị
                    </Link>
                  ) : (
                    <>
                      <Link to="/account/orders" className="gs-footer-link" style={{ display: 'block' }}>
                        Đơn hàng của tôi
                      </Link>
                      <Link to="/account/profile" className="gs-footer-link" style={{ display: 'block' }}>
                        Tài khoản
                      </Link>
                    </>
                  )}
                </>
              ) : (
                <Link to="/login" className="gs-footer-link" style={{ display: 'block' }}>
                  Đăng nhập
                </Link>
              )}
              <Link to="/policies/dieu-khoan" className="gs-footer-link" style={{ display: 'block' }}>
                Điều khoản sử dụng
              </Link>
              <Link to="/policies/bao-mat" className="gs-footer-link" style={{ display: 'block' }}>
                Chính sách bảo mật
              </Link>
              <Link to="/policies/doi-tra" className="gs-footer-link" style={{ display: 'block' }}>
                Đổi trả
              </Link>
            </div>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: 12 }}>
              Danh mục
            </Title>
            <div style={{ lineHeight: 2, fontSize: 13, opacity: 0.9 }}>
              {FOOTER_CATS.map((c) => (
                <Link key={c.to} to={c.to} className="gs-footer-link" style={{ display: 'block' }}>
                  {c.label}
                </Link>
              ))}
            </div>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: 12 }}>
              Kết nối
            </Title>
            <Text style={{ color: '#F3E9E2', opacity: 0.9, fontSize: 13 }}>
              Mỹ phẩm & chăm sóc da chọn lọc. Tone be hồng – dịu nhẹ cho làn da bạn.
            </Text>
            {isDemoContact && (
              <Text
                style={{
                  display: 'block',
                  marginTop: 8,
                  color: '#F3E9E2',
                  opacity: 0.7,
                  fontSize: 11,
                }}
              >
                Hotline/email trên là số demo đồ án — đổi trong Admin → Cài đặt → store_info.
              </Text>
            )}
            <a
              href={`tel:${String(hotline).replace(/\s/g, '')}`}
              style={{
                marginTop: 16,
                display: 'inline-block',
                background: colors.blush,
                color: colors.text,
                padding: '8px 14px',
                borderRadius: 8,
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              CSKH {hotline}
            </a>
          </Col>
        </Row>

        <div
          style={{
            marginTop: 28,
            paddingTop: 16,
            borderTop: '1px solid rgba(255,255,255,0.15)',
            textAlign: 'center',
            fontSize: 12,
            opacity: 0.75,
          }}
        >
          © {new Date().getFullYear()} GlowSkin Beauty · Đồ án tốt nghiệp – Website TMĐT + AI
          Marketing
          <div style={{ marginTop: 6 }}>
            Product sample data ©{' '}
            <a
              href="https://huggingface.co/datasets/thebeautyapi/beautyproducts"
              target="_blank"
              rel="noreferrer"
              className="gs-footer-link"
            >
              thebeautyapi/beautyproducts
            </a>{' '}
            (CC BY-NC 4.0)
          </div>
        </div>
      </div>
    </footer>
  );
}

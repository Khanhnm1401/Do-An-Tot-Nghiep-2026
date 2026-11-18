import { Alert, Button, Layout, Space } from 'antd';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CustomerChatWidget from '../../components/chat/CustomerChatWidget';
import { useAuthStore } from '../../stores/authStore';
import { colors } from '../../theme/tokens';

const { Content } = Layout;

export default function ClientLayout() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const user = useAuthStore((s) => s.user);
  const isAdminBrowsing = user?.role === 'admin';

  return (
    <Layout style={{ minHeight: '100vh', background: colors.cream }}>
      <Header />
      {isAdminBrowsing && (
        <div className="gs-container" style={{ paddingTop: isHome ? 12 : 0 }}>
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: isHome ? 0 : 16 }}
            message="Bạn đang xem storefront với tài khoản Quản trị viên"
            description="Đặt hàng / chat CSKH bằng admin không phải luồng khách thật. Nên mở ẩn danh hoặc đăng nhập customer@shop.com để demo khách."
            action={
              <Space orientation="vertical" size={4}>
                <Link to="/admin">
                  <Button size="small" type="primary">
                    Về Admin
                  </Button>
                </Link>
              </Space>
            }
          />
        </div>
      )}
      <Content style={{ padding: isHome ? '0 0 56px' : '24px 0 48px' }}>
        {isHome ? (
          <Outlet />
        ) : (
          <div className="gs-container">
            <Outlet />
          </div>
        )}
      </Content>
      <Footer />
      {!isAdminBrowsing && <CustomerChatWidget />}
    </Layout>
  );
}

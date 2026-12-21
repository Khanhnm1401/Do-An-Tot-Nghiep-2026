import { Layout, Menu, Typography, Button } from 'antd';
import {
  DashboardOutlined,
  ShoppingOutlined,
  AppstoreOutlined,
  LogoutOutlined,
  HomeOutlined,
  ShoppingCartOutlined,
  DatabaseOutlined,
  BarChartOutlined,
  SettingOutlined,
  RobotOutlined,
  UserOutlined,
  StarOutlined,
  TagOutlined,
  PictureOutlined,
  MessageOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';

const { Header, Sider, Content } = Layout;

const items = [
  { key: '/admin', icon: <DashboardOutlined />, label: <Link to="/admin">Dashboard</Link> },
  {
    key: '/admin/orders',
    icon: <ShoppingCartOutlined />,
    label: <Link to="/admin/orders">Đơn hàng</Link>,
  },
  {
    key: '/admin/products',
    icon: <ShoppingOutlined />,
    label: <Link to="/admin/products">Sản phẩm</Link>,
  },
  {
    key: '/admin/categories',
    icon: <AppstoreOutlined />,
    label: <Link to="/admin/categories">Danh mục</Link>,
  },
  {
    key: '/admin/brands',
    icon: <ShopOutlined />,
    label: <Link to="/admin/brands">Thương hiệu</Link>,
  },
  {
    key: 'stock',
    icon: <DatabaseOutlined />,
    label: 'Kho',
    children: [
      { key: '/admin/stock/inventory', label: <Link to="/admin/stock/inventory">Tồn kho</Link> },
      { key: '/admin/stock/receipts', label: <Link to="/admin/stock/receipts">Phiếu nhập</Link> },
      { key: '/admin/stock/issues', label: <Link to="/admin/stock/issues">Phiếu xuất</Link> },
      { key: '/admin/stock/movements', label: <Link to="/admin/stock/movements">Lịch sử kho</Link> },
    ],
  },
  {
    key: '/admin/reports',
    icon: <BarChartOutlined />,
    label: <Link to="/admin/reports">Báo cáo</Link>,
  },
  {
    key: '/admin/customers',
    icon: <UserOutlined />,
    label: <Link to="/admin/customers">Khách hàng</Link>,
  },
  {
    key: '/admin/reviews',
    icon: <StarOutlined />,
    label: <Link to="/admin/reviews">Đánh giá</Link>,
  },
  {
    key: '/admin/vouchers',
    icon: <TagOutlined />,
    label: <Link to="/admin/vouchers">Voucher</Link>,
  },
  {
    key: '/admin/banners',
    icon: <PictureOutlined />,
    label: <Link to="/admin/banners">Banner</Link>,
  },
  {
    key: '/admin/ai-marketing',
    icon: <RobotOutlined />,
    label: <Link to="/admin/ai-marketing">AI Marketing</Link>,
  },
  {
    key: '/admin/chat',
    icon: <MessageOutlined />,
    label: <Link to="/admin/chat">Chat khách</Link>,
  },
  {
    key: '/admin/settings',
    icon: <SettingOutlined />,
    label: <Link to="/admin/settings">Cài đặt</Link>,
  },
];

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const selected = location.pathname.startsWith('/admin/stock')
    ? location.pathname
    : location.pathname.startsWith('/admin/orders')
      ? '/admin/orders'
      : location.pathname.startsWith('/admin/products')
        ? '/admin/products'
        : location.pathname === '/admin'
          ? '/admin'
          : location.pathname;

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider breakpoint="lg" collapsedWidth={64} theme="light" style={{ borderRight: '1px solid #eee' }}>
        <div style={{ padding: 16, fontWeight: 700, color: '#8B6358', fontFamily: 'Cormorant Garamond, serif', fontSize: 22 }}>
          GlowSkin Admin
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selected]}
          defaultOpenKeys={['stock']}
          items={items}
        />
      </Sider>
      <Layout style={{ minWidth: 0 }}>
        <Header
          style={{
            background: '#fff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingInline: 24,
            borderBottom: '1px solid #eee',
          }}
        >
          <Typography.Text type="secondary">Quản trị cửa hàng</Typography.Text>
          <div style={{ display: 'flex', gap: 8 }}>
            <Button icon={<HomeOutlined />} onClick={() => navigate('/')}>
              Xem website
            </Button>
            <Button
              icon={<LogoutOutlined />}
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              Đăng xuất
            </Button>
          </div>
        </Header>
        <Content style={{ padding: 24, minWidth: 0 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

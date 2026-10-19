import { Badge, Button, Dropdown, Input, Layout, Space } from 'antd';
import {
  ShoppingCartOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';

const { Header: AntHeader } = Layout;

export default function Header() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const count = useCartStore((s) => s.count());
  const [q, setQ] = useState('');

  const menuItems = user
    ? [
        { key: 'orders', label: <Link to="/account/orders">Đơn hàng của tôi</Link> },
        { key: 'addresses', label: <Link to="/account/addresses">Sổ địa chỉ</Link> },
        { key: 'profile', label: <Link to="/account/profile">Tài khoản</Link> },
        ...(user.role === 'admin'
          ? [
              {
                key: 'admin',
                icon: <DashboardOutlined />,
                label: <Link to="/admin">Trang quản trị</Link>,
              },
            ]
          : []),
        {
          key: 'logout',
          icon: <LogoutOutlined />,
          label: 'Đăng xuất',
          onClick: () => {
            logout();
            navigate('/');
          },
        },
      ]
    : [
        { key: 'login', label: <Link to="/login">Đăng nhập</Link> },
        { key: 'register', label: <Link to="/register">Đăng ký</Link> },
      ];

  return (
    <AntHeader
      style={{
        background: '#fff',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        borderBottom: '1px solid #eee',
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      <Link to="/" style={{ fontWeight: 700, fontSize: 20, color: '#2F6B4F', whiteSpace: 'nowrap' }}>
        GlowSkin
      </Link>
      <Input.Search
        placeholder="Tìm kiếm sản phẩm..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onSearch={(value) => value && navigate(`/search?q=${encodeURIComponent(value)}`)}
        style={{ maxWidth: 480, flex: 1 }}
        allowClear
      />
      <Space>
        <Link to="/cart">
          <Badge count={count} size="small">
            <Button icon={<ShoppingCartOutlined />}>Giỏ hàng</Button>
          </Badge>
        </Link>
        <Dropdown menu={{ items: menuItems }} placement="bottomRight">
          <Button icon={<UserOutlined />}>
            {user ? user.fullName : 'Tài khoản'}
          </Button>
        </Dropdown>
      </Space>
    </AntHeader>
  );
}

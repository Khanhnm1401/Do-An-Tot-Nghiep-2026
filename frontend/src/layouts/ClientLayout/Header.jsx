import {
  AutoComplete,
  Badge,
  Button,
  Drawer,
  Dropdown,
  Grid,
  Input,
  Layout,
  Menu,
  Space,
} from 'antd';
import {
  ShoppingCartOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  MenuOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { productApi } from '../../api/product.api';
import { categoryApi } from '../../api/category.api';

const { Header: AntHeader } = Layout;
const { useBreakpoint } = Grid;

export default function Header() {
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const isMobile = !screens.md;
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const count = useCartStore((s) => s.count());
  const [q, setQ] = useState('');
  const [options, setOptions] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryApi.tree()).data,
    enabled: isMobile,
  });

  useEffect(() => {
    if (!q || q.trim().length < 2) {
      setOptions([]);
      return undefined;
    }
    const t = setTimeout(async () => {
      try {
        const res = await productApi.suggest(q.trim());
        const items = res.data || [];
        setOptions(
          items.map((p) => ({
            value: p.name,
            label: (
              <Link
                to={`/product/${p.slug}`}
                onClick={() => {
                  setQ('');
                  setOptions([]);
                  setSearchOpen(false);
                }}
                style={{ display: 'flex', gap: 8, alignItems: 'center' }}
              >
                <img
                  src={
                    p.images?.[0]?.imageUrl ||
                    'https://placehold.co/40x40?text=GS'
                  }
                  alt=""
                  width={36}
                  height={36}
                  style={{ objectFit: 'cover', borderRadius: 6 }}
                />
                <span style={{ flex: 1 }}>{p.name}</span>
              </Link>
            ),
          })),
        );
      } catch {
        setOptions([]);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const menuItems = useMemo(
    () =>
      user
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
          ],
    [user, logout, navigate],
  );

  const categoryMenuItems = [
    { key: 'all', label: 'Tất cả sản phẩm' },
    ...(categories || []).map((c) => ({
      key: c.slug,
      label: c.name,
      children: (c.children || []).map((child) => ({
        key: child.slug,
        label: child.name,
      })),
    })),
  ];

  const searchBox = (
    <AutoComplete
      options={options}
      value={q}
      onChange={setQ}
      style={{ width: '100%', maxWidth: isMobile ? '100%' : 480 }}
      onSelect={() => {
        setQ('');
        setOptions([]);
      }}
    >
      <Input.Search
        placeholder="Tìm kiếm sản phẩm..."
        onSearch={(value) => {
          if (value) {
            navigate(`/search?q=${encodeURIComponent(value)}`);
            setSearchOpen(false);
          }
        }}
        allowClear
        enterButton
      />
    </AutoComplete>
  );

  return (
    <>
      <AntHeader
        style={{
          background: '#fff',
          padding: isMobile ? '0 12px' : '0 24px',
          display: 'flex',
          alignItems: 'center',
          gap: isMobile ? 8 : 16,
          borderBottom: '1px solid #eee',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          height: 64,
        }}
      >
        {isMobile && (
          <Button
            type="text"
            icon={<MenuOutlined />}
            onClick={() => setDrawerOpen(true)}
            aria-label="Menu"
          />
        )}
        <Link
          to="/"
          style={{
            fontWeight: 700,
            fontSize: isMobile ? 18 : 20,
            color: '#2F6B4F',
            whiteSpace: 'nowrap',
          }}
        >
          GlowSkin
        </Link>
        {!isMobile && <div style={{ flex: 1 }}>{searchBox}</div>}
        <Space size={isMobile ? 4 : 8} style={{ marginLeft: 'auto' }}>
          {isMobile && (
            <Button
              type="text"
              icon={<SearchOutlined />}
              onClick={() => setSearchOpen(true)}
              aria-label="Tìm kiếm"
            />
          )}
          <Link to="/cart">
            <Badge count={count} size="small">
              <Button icon={<ShoppingCartOutlined />}>
                {!isMobile && 'Giỏ hàng'}
              </Button>
            </Badge>
          </Link>
          <Dropdown menu={{ items: menuItems }} placement="bottomRight">
            <Button icon={<UserOutlined />}>
              {!isMobile && (user ? user.fullName : 'Tài khoản')}
            </Button>
          </Dropdown>
        </Space>
      </AntHeader>

      <Drawer
        title="Tìm kiếm"
        placement="top"
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        height={140}
      >
        {searchBox}
      </Drawer>

      <Drawer
        title="Menu"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={300}
      >
        <Menu
          mode="inline"
          items={categoryMenuItems}
          onClick={({ key }) => {
            if (key === 'all') navigate('/search');
            else navigate(`/category/${key}`);
            setDrawerOpen(false);
          }}
          style={{ border: 'none', marginBottom: 16 }}
        />
        <Space orientation="vertical" style={{ width: '100%' }}>
          <Link to="/account/orders" onClick={() => setDrawerOpen(false)}>
            Đơn hàng của tôi
          </Link>
          <Link to="/account/addresses" onClick={() => setDrawerOpen(false)}>
            Sổ địa chỉ
          </Link>
        </Space>
      </Drawer>
    </>
  );
}

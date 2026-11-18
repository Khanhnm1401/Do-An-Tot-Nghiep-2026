import {
  AutoComplete,
  Badge,
  Button,
  Drawer,
  Grid,
  Input,
  Menu,
  Modal,
  Typography,
  message,
} from 'antd';
import {
  ShoppingCartOutlined,
  UserOutlined,
  LogoutOutlined,
  DashboardOutlined,
  MenuOutlined,
  SearchOutlined,
  CustomerServiceOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  DownOutlined,
  HistoryOutlined,
  ShopOutlined,
  WalletOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import { useCartStore } from '../../stores/cartStore';
import { productApi } from '../../api/product.api';
import { categoryApi } from '../../api/category.api';
import { colors } from '../../theme/tokens';

const { useBreakpoint } = Grid;

/** Chỉ gắn children khi có danh mục con — tránh SubMenu rỗng (không click được). */
function buildNavItems(categories = []) {
  return [
    { key: 'all', label: 'Tất cả sản phẩm' },
    { key: 'brands', label: 'Thương hiệu' },
    ...categories.map((c) => {
      const kids = (c.children || []).filter(Boolean);
      if (kids.length) {
        return {
          key: c.slug,
          label: c.name,
          children: kids.map((child) => ({
            key: child.slug,
            label: child.name,
          })),
        };
      }
      return { key: c.slug, label: c.name };
    }),
  ];
}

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
  const [storeOpen, setStoreOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await categoryApi.tree()).data,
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
                  src={p.images?.[0]?.imageUrl || '/placeholder-product.svg'}
                  alt=""
                  width={36}
                  height={36}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/placeholder-product.svg';
                  }}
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

  useEffect(() => {
    if (!accountOpen) return undefined;
    const onDocClick = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) {
        setAccountOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [accountOpen]);

  const goAccount = (path) => {
    setAccountOpen(false);
    navigate(path);
  };

  const doLogout = () => {
    setAccountOpen(false);
    logout();
    navigate('/');
    message.success('Đã đăng xuất');
  };

  const isAdmin = user?.role === 'admin';

  const navItems = useMemo(() => buildNavItems(categories || []), [categories]);

  const goCategory = ({ key }) => {
    if (!key) return;
    if (key === 'all') navigate('/search');
    else if (key === 'brands') navigate('/brands');
    else navigate(`/category/${key}`);
    setDrawerOpen(false);
  };

  const searchBox = (
    <AutoComplete
      options={options}
      value={q}
      onChange={setQ}
      style={{ width: '100%' }}
      onSelect={() => {
        setQ('');
        setOptions([]);
      }}
    >
      <Input.Search
        size="large"
        placeholder="Tìm kiếm sản phẩm, thương hiệu..."
        onSearch={(value) => {
          const term = (value || q || '').trim();
          if (term) {
            navigate(`/search?q=${encodeURIComponent(term)}`);
            setSearchOpen(false);
          } else {
            message.info('Nhập từ khóa để tìm kiếm');
          }
        }}
        allowClear
        enterButton={<SearchOutlined />}
      />
    </AutoComplete>
  );

  return (
    <>
      <div className="gs-promo-bar">
        GlowSkin Beauty · Ưu đãi chăm sóc da · Miễn phí ship đơn từ 500.000đ
      </div>

      <div className="gs-header-main">
        <div
          className="gs-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: isMobile ? 8 : 20,
            paddingTop: 12,
            paddingBottom: 12,
          }}
        >
          {isMobile && (
            <Button
              type="text"
              icon={<MenuOutlined />}
              aria-label="Mở menu danh mục"
              onClick={() => setDrawerOpen(true)}
            />
          )}

          <Link
            to="/"
            className="brand-font"
            style={{
              fontSize: isMobile ? 26 : 32,
              fontWeight: 700,
              color: colors.dustyDeep,
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            GlowSkin
          </Link>

          {!isMobile && <div style={{ flex: 1, maxWidth: 560 }}>{searchBox}</div>}

          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: isMobile ? 4 : 12,
              flexShrink: 0,
            }}
          >
            {isMobile && (
              <Button
                type="text"
                icon={<SearchOutlined />}
                aria-label="Tìm kiếm"
                onClick={() => setSearchOpen(true)}
              />
            )}
            {!isMobile && (
              <>
                <Button
                  type="text"
                  icon={<EnvironmentOutlined />}
                  style={{ color: colors.textMuted }}
                  onClick={() => setStoreOpen(true)}
                >
                  Hệ thống
                </Button>
                <Button
                  type="text"
                  icon={<CustomerServiceOutlined />}
                  style={{ color: colors.textMuted }}
                  href="tel:19001234"
                >
                  Hotline
                </Button>
              </>
            )}
            {user ? (
              <div
                ref={accountRef}
                className={`gs-account${accountOpen ? ' is-open' : ''}`}
              >
                <button
                  type="button"
                  className="gs-account-trigger"
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAccountOpen((v) => !v);
                  }}
                >
                  <UserOutlined />
                  <span className="gs-account-name">{user.fullName}</span>
                  <DownOutlined className="gs-account-caret" />
                </button>

                <div className="gs-account-panel" role="menu">
                  <div className="gs-account-hello">
                    Xin chào
                    <strong>{user.fullName}</strong>
                    {isAdmin && <span className="gs-account-role">Quản trị viên</span>}
                  </div>

                  {isAdmin ? (
                    <>
                      <button type="button" role="menuitem" onClick={() => goAccount('/')}>
                        <ShopOutlined /> Xem trang bán hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/admin')}>
                        <DashboardOutlined /> Trang admin quản lý
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" role="menuitem" onClick={() => goAccount('/cart')}>
                        <ShoppingCartOutlined /> Xem giỏ hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/orders')}>
                        <UnorderedListOutlined /> Xem đơn hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/purchases')}>
                        <HistoryOutlined /> Lịch sử mua hàng
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/purchases')}>
                        <WalletOutlined /> Số tiền & sản phẩm đã mua
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/profile')}>
                        <UserOutlined /> Hồ sơ tài khoản
                      </button>
                      <button type="button" role="menuitem" onClick={() => goAccount('/account/addresses')}>
                        Sổ địa chỉ
                      </button>
                    </>
                  )}

                  <div className="gs-account-divider" />
                  <button type="button" role="menuitem" className="is-danger" onClick={doLogout}>
                    <LogoutOutlined /> Đăng xuất
                  </button>
                </div>
              </div>
            ) : (
              <Button
                type="primary"
                icon={<UserOutlined />}
                onClick={() => navigate('/login')}
                style={{
                  background: colors.dusty,
                  borderColor: colors.dusty,
                  fontWeight: 600,
                }}
              >
                {isMobile ? '' : 'Đăng nhập'}
              </Button>
            )}
            <Link to="/cart" aria-label={`Giỏ hàng${count ? `, ${count} sản phẩm` : ''}`}>
              <Badge count={count} color={colors.earth} size="small">
                <Button
                  type="primary"
                  icon={<ShoppingCartOutlined />}
                  style={{
                    background: colors.dusty,
                    borderColor: colors.dusty,
                    borderRadius: 10,
                    fontWeight: 600,
                  }}
                >
                  {!isMobile && 'Giỏ hàng'}
                </Button>
              </Badge>
            </Link>
          </div>
        </div>
      </div>

      {!isMobile && (
        <div className="gs-nav-bar">
          <div className="gs-container">
            <Menu
              mode="horizontal"
              selectable={false}
              triggerSubMenuAction="hover"
              items={navItems}
              onClick={goCategory}
              style={{ lineHeight: '44px' }}
            />
          </div>
        </div>
      )}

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
        title="Danh mục"
        placement="left"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={300}
      >
        <Menu
          mode="inline"
          items={navItems}
          onClick={goCategory}
          style={{ border: 'none' }}
        />
        <div style={{ marginTop: 24, padding: '0 12px' }}>
          <Button
            block
            icon={<PhoneOutlined />}
            href="tel:19001234"
            style={{ marginBottom: 8 }}
          >
            Gọi hotline 1900 1234
          </Button>
          <Button block icon={<EnvironmentOutlined />} onClick={() => setStoreOpen(true)}>
            Hệ thống cửa hàng
          </Button>
        </div>
      </Drawer>

      <Modal
        title="Hệ thống cửa hàng GlowSkin"
        open={storeOpen}
        onCancel={() => setStoreOpen(false)}
        footer={[
          <Button key="close" onClick={() => setStoreOpen(false)}>
            Đóng
          </Button>,
          <Button key="call" type="primary" href="tel:19001234" icon={<PhoneOutlined />}>
            Gọi 1900 1234
          </Button>,
        ]}
      >
        <Typography.Paragraph>
          <strong>GlowSkin Beauty – Showroom demo</strong>
        </Typography.Paragraph>
        <Typography.Paragraph style={{ marginBottom: 8 }}>
          123 Nguyễn Huệ, Quận 1, TP.HCM
        </Typography.Paragraph>
        <Typography.Paragraph type="secondary" style={{ marginBottom: 0 }}>
          Giờ mở cửa: 9:00 – 21:00 (T2–CN) · Hotline: 1900 1234 · Email: hello@glowskin.vn
        </Typography.Paragraph>
      </Modal>
    </>
  );
}

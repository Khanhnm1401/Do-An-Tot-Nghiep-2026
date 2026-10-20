import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import CategoryMenu from './CategoryMenu';
import Footer from './Footer';

const { Content } = Layout;

export default function ClientLayout() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header />
      <CategoryMenu />
      <Content
        style={{
          maxWidth: 1200,
          width: '100%',
          margin: '0 auto',
          padding: '16px 12px 24px',
          boxSizing: 'border-box',
        }}
      >
        <Outlet />
      </Content>
      <Footer />
    </Layout>
  );
}

import { Layout } from 'antd';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import CustomerChatWidget from '../../components/chat/CustomerChatWidget';
import { colors } from '../../theme/tokens';

const { Content } = Layout;

export default function ClientLayout() {
  return (
    <Layout style={{ minHeight: '100vh', background: colors.cream }}>
      <Header />
      <Content style={{ padding: '20px 0 32px' }}>
        <div className="gs-container">
          <Outlet />
        </div>
      </Content>
      <Footer />
      <CustomerChatWidget />
    </Layout>
  );
}

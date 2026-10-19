import { Layout, Typography } from 'antd';

const { Footer: AntFooter } = Layout;

export default function Footer() {
  return (
    <AntFooter style={{ textAlign: 'center', background: '#1f2a24', color: '#d7e3db' }}>
      <Typography.Title level={4} style={{ color: '#fff', marginBottom: 8 }}>
        GlowSkin Beauty
      </Typography.Title>
      <div>Hotline: 1900 1234 · hello@glowskin.vn</div>
      <div style={{ marginTop: 8, opacity: 0.7 }}>
        © {new Date().getFullYear()} Đồ án tốt nghiệp – Website TMĐT + AI Marketing
      </div>
    </AntFooter>
  );
}

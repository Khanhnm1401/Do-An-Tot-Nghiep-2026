import { Card, Typography } from 'antd';
import { Link, useParams } from 'react-router-dom';
import { colors } from '../../../theme/tokens';

const { Title, Paragraph, Text } = Typography;

const POLICIES = {
  'dieu-khoan': {
    title: 'Điều khoản sử dụng',
    sections: [
      {
        h: '1. Chấp nhận điều khoản',
        p: 'Khi truy cập và mua hàng trên GlowSkin, bạn đồng ý với các điều khoản này. Nếu không đồng ý, vui lòng ngừng sử dụng website.',
      },
      {
        h: '2. Tài khoản',
        p: 'Bạn chịu trách nhiệm bảo mật thông tin đăng nhập. Thông tin đăng ký phải chính xác. GlowSkin có quyền khóa tài khoản vi phạm hoặc gian lận.',
      },
      {
        h: '3. Đặt hàng & giá',
        p: 'Giá sản phẩm, phí vận chuyển và khuyến mãi hiển thị tại thời điểm đặt hàng. Đơn hàng chỉ được xác nhận sau khi GlowSkin kiểm tra tồn kho và (nếu chuyển khoản) đã nhận thanh toán.',
      },
      {
        h: '4. Thanh toán',
        p: 'Hỗ trợ COD và chuyển khoản ngân hàng (VietQR). Bạn cam kết thanh toán đúng số tiền và nội dung chuyển khoản theo mã đơn.',
      },
      {
        h: '5. Liên hệ',
        p: 'Hotline 0979800733 · Email nguyenminhkhanh140104@gmail.com · Giờ hỗ trợ 9:00–21:00 hàng ngày.',
      },
    ],
  },
  'doi-tra': {
    title: 'Chính sách đổi trả',
    sections: [
      {
        h: '1. Thời hạn',
        p: 'Đổi/trả trong vòng 7 ngày kể từ ngày nhận hàng đối với sản phẩm còn nguyên seal, chưa mở nắp / chưa sử dụng (trừ lỗi do nhà sản xuất).',
      },
      {
        h: '2. Điều kiện được chấp nhận',
        p: 'Còn hóa đơn/mã đơn; bao bì đầy đủ; không thuộc nhóm đã mở seal vì lý do vệ sinh (trừ lỗi sản xuất rõ ràng).',
      },
      {
        h: '3. Không áp dụng',
        p: 'Sản phẩm đã sử dụng một phần; hư hỏng do bảo quản sai; thiếu phụ kiện; quá thời hạn 7 ngày.',
      },
      {
        h: '4. Quy trình',
        p: 'Liên hệ CSKH qua chat/hotline → gửi ảnh sản phẩm & mã đơn → GlowSkin hướng dẫn gửi hàng → đổi sản phẩm cùng loại hoặc hoàn tiền theo phương thức đã thanh toán (3–7 ngày làm việc sau khi nhận hàng trả).',
      },
      {
        h: '5. Phí vận chuyển đổi trả',
        p: 'Lỗi từ GlowSkin/NCC: shop chịu phí. Đổi ý khách hàng: khách chịu phí vận chuyển 2 chiều.',
      },
    ],
  },
  'bao-mat': {
    title: 'Chính sách bảo mật',
    sections: [
      {
        h: '1. Dữ liệu thu thập',
        p: 'Họ tên, email, số điện thoại, địa chỉ giao hàng, lịch sử đơn hàng, và dữ liệu đăng nhập (mật khẩu được hash; hoặc Google ID nếu đăng nhập Google).',
      },
      {
        h: '2. Mục đích sử dụng',
        p: 'Xử lý đơn hàng, hỗ trợ khách hàng, cải thiện trải nghiệm, gửi thông báo liên quan đơn hàng. Không bán dữ liệu cá nhân cho bên thứ ba vì mục đích marketing ngoài GlowSkin.',
      },
      {
        h: '3. Lưu trữ & bảo vệ',
        p: 'Dữ liệu lưu trên máy chủ có kiểm soát truy cập. Mật khẩu không lưu dạng plaintext. Token đặt lại mật khẩu có hạn 30 phút.',
      },
      {
        h: '4. Cookie / phiên',
        p: 'Website dùng token đăng nhập trên trình duyệt (localStorage) để duy trì phiên. Bạn có thể đăng xuất để xoá phiên.',
      },
      {
        h: '5. Quyền của bạn',
        p: 'Yêu cầu xem/sửa thông tin cá nhân trong mục Tài khoản, hoặc liên hệ nguyenminhkhanh140104@gmail.com để hỗ trợ xoá/khóa tài khoản theo quy định.',
      },
    ],
  },
  'van-chuyen': {
    title: 'Chính sách vận chuyển',
    sections: [
      {
        h: '1. Phạm vi',
        p: 'Giao hàng toàn quốc. Thời gian dự kiến 2–5 ngày làm việc tùy khu vực (không tính ngày nghỉ lễ).',
      },
      {
        h: '2. Phí ship',
        p: 'Phí đồng giá theo cấu hình cửa hàng; miễn phí khi đơn đạt ngưỡng miễn ship (xem thông báo trên website).',
      },
      {
        h: '3. Kiểm hàng',
        p: 'Được đồng kiểm khi nhận (COD). Từ chối nhận nếu hộp móp/méo nặng hoặc sai sản phẩm — liên hệ ngay CSKH.',
      },
    ],
  },
};

export default function PolicyPage() {
  const { slug } = useParams();
  const policy = POLICIES[slug] || null;

  if (!policy) {
    return (
      <Card style={{ maxWidth: 720, margin: '24px auto' }}>
        <Title level={3}>Không tìm thấy trang chính sách</Title>
        <Link to="/">Về trang chủ</Link>
      </Card>
    );
  }

  return (
    <div style={{ maxWidth: 720, margin: '24px auto' }}>
      <Card>
        <Text style={{ color: colors.textMuted, fontSize: 12 }}>GlowSkin Beauty</Text>
        <Title level={2} style={{ color: colors.dustyDeep, marginTop: 4 }}>
          {policy.title}
        </Title>
        <Paragraph type="secondary">Cập nhật lần cuối: 11/2026 · Áp dụng cho website GlowSkin.</Paragraph>
        {policy.sections.map((s) => (
          <div key={s.h} style={{ marginBottom: 20 }}>
            <Title level={4} style={{ marginBottom: 8 }}>
              {s.h}
            </Title>
            <Paragraph style={{ marginBottom: 0 }}>{s.p}</Paragraph>
          </div>
        ))}
        <div style={{ marginTop: 24, display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/policies/dieu-khoan">Điều khoản</Link>
          <Link to="/policies/doi-tra">Đổi trả</Link>
          <Link to="/policies/bao-mat">Bảo mật</Link>
          <Link to="/policies/van-chuyen">Vận chuyển</Link>
        </div>
      </Card>
    </div>
  );
}

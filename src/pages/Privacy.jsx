import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Shield } from 'lucide-react';

export default function Privacy() {
  return (
    <div style={{ background: '#FDF8F3', minHeight: '100vh', maxWidth: 480, margin: '0 auto', paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '40px 24px 16px' }}>
        <Link to="/" style={{ width: 40, height: 40, borderRadius: '50%', background: '#FFFFFF', border: '1px solid #EDE4D8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ArrowLeft style={{ width: 18, height: 18, color: '#1E0F00' }} />
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Shield style={{ width: 20, height: 20, color: '#2E9E9A' }} />
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1E0F00', margin: 0, fontFamily: 'var(--font-heading)' }}>
            Chính sách quyền riêng tư
          </h1>
        </div>
      </div>

      {/* Body */}
      <div style={{ paddingInline: 24, color: '#1E0F00', fontSize: 14, lineHeight: 1.7 }}>
        <p style={{ fontSize: 12, color: '#9C7A5A', margin: '0 0 20px' }}>
          Cập nhật lần cuối: 22/06/2026
        </p>

        <p style={{ margin: '0 0 16px' }}>
          SAYNAMA cam kết bảo vệ quyền riêng tư của người dùng. Chính sách này mô tả cách chúng tôi thu thập, sử dụng và bảo vệ thông tin cá nhân của bạn khi sử dụng ứng dụng.
        </p>

        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 8px', color: '#1E0F00' }}>1. Thông tin chúng tôi thu thập</h2>
        <p style={{ margin: '0 0 8px' }}>• <b>Thông tin tài khoản:</b> Họ tên, email, số điện thoại khi bạn đăng ký.</p>
        <p style={{ margin: '0 0 8px' }}>• <b>Thông tin đơn hàng:</b> Địa chỉ nhận hàng, sản phẩm đã mua, phương thức thanh toán.</p>
        <p style={{ margin: '0 0 8px' }}>• <b>Thông tin hoạt động:</b> Lịch sử tích điểm, mã giới thiệu, giao dịch thưởng.</p>
        <p style={{ margin: '0 0 8px' }}>• <b>Thông tin thiết bị:</b> Dữ liệu kỹ thuật cần thiết để vận hành ứng dụng.</p>

        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 8px', color: '#1E0F00' }}>2. Cách chúng tôi sử dụng thông tin</h2>
        <p style={{ margin: '0 0 8px' }}>• Xử lý đơn hàng và giao dịch thanh toán.</p>
        <p style={{ margin: '0 0 8px' }}>• Quản lý chương trình thành viên, tích điểm và đổi thưởng.</p>
        <p style={{ margin: '0 0 8px' }}>• Gửi thông báo về sự kiện, khuyến mãi và cập nhật đơn hàng.</p>
        <p style={{ margin: '0 0 8px' }}>• Cải thiện trải nghiệm người dùng và dịch vụ khách hàng.</p>

        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 8px', color: '#1E0F00' }}>3. Chia sẻ thông tin</h2>
        <p style={{ margin: '0 0 16px' }}>
          Chúng tôi không bán hoặc cho thuê thông tin cá nhân của bạn. Thông tin chỉ được chia sẻ với đối tác vận chuyển, thanh toán khi cần thiết để hoàn thành đơn hàng, hoặc khi pháp luật yêu cầu.
        </p>

        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 8px', color: '#1E0F00' }}>4. Bảo mật dữ liệu</h2>
        <p style={{ margin: '0 0 16px' }}>
          SAYNAMA áp dụng các biện pháp kỹ thuật và tổ chức để bảo vệ thông tin của bạn khỏi truy cập, sử dụng hoặc tiết lộ trái phép.
        </p>

        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 8px', color: '#1E0F00' }}>5. Quyền của bạn</h2>
        <p style={{ margin: '0 0 8px' }}>• Truy cập và cập nhật thông tin cá nhân của bạn.</p>
        <p style={{ margin: '0 0 8px' }}>• Yêu cầu xóa tài khoản và dữ liệu liên quan.</p>
        <p style={{ margin: '0 0 8px' }}>• Từ chối nhận thông báo marketing.</p>

        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '24px 0 8px', color: '#1E0F00' }}>6. Liên hệ</h2>
        <p style={{ margin: '0 0 16px' }}>
          Nếu bạn có câu hỏi về chính sách quyền riêng tư, vui lòng liên hệ với chúng tôi qua email: <b>support@saynama.com</b>
        </p>

        <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #EDE4D8', textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: '#9C7A5A', margin: 0 }}>© 2026 SAYNAMA. Mọi quyền được bảo lưu.</p>
        </div>
      </div>
    </div>
  );
}
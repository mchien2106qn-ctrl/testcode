import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import api from '../api/axios';
import { useToast } from '../context/ToastContext';

export default function SetupPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    store_name: '',
    full_name: '',
    phone: '',
    email: '',
    password: '',
  });

  useEffect(() => {
    api.get('/setup/status')
      .then((res) => {
        const needed = Boolean(res.data.data?.needs_setup);
        setNeedsSetup(needed);
        if (!needed) navigate('/login', { replace: true });
      })
      .finally(() => setChecking(false));
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 12) {
      toast.error('Số điện thoại không hợp lệ');
      return;
    }
    if (form.password.length < 8) {
      toast.error('Mật khẩu quản trị cần tối thiểu 8 ký tự');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/setup/init', form);
      const { token, user } = res.data.data;
      localStorage.setItem('shopvn_token', token);
      localStorage.setItem('shopvn_user', JSON.stringify(user));
      toast.success('Đã tạo tài khoản quản trị thành công!');
      window.location.href = '/admin/settings';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thiết lập thất bại');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F7F5F0]">
        <div className="w-7 h-7 border-2 border-[#141413] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!needsSetup) return null;

  return (
    <div className="min-h-[80vh] bg-[#F7F5F0] flex items-center justify-center px-4 py-12">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-white border border-[#E6E2D9] p-6 sm:p-8 space-y-5">
        <div className="space-y-1.5">
          <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-[#D1432A] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" /> Khởi tạo hệ thống lần đầu
          </p>
          <h1 className="text-2xl font-bold text-[#141413]">Tạo tài khoản Quản trị</h1>
          <p className="text-xs text-[#6E6A63]">
            Hệ thống chưa có quản trị viên. Biểu mẫu này chỉ hoạt động đúng 1 lần duy nhất và sẽ tự động khóa sau khi hoàn tất.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#141413] mb-1">Tên cửa hàng</label>
            <input required value={form.store_name} onChange={(e) => setForm({ ...form, store_name: e.target.value })} placeholder="VD: TenShopCuaBan" className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D9] bg-[#F7F5F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#141413] mb-1">Họ tên quản trị viên</label>
            <input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D9] bg-[#F7F5F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#141413] mb-1">Số điện thoại đăng nhập Admin</label>
            <input required type="tel" inputMode="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="VD: 0901234567" className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D9] bg-[#F7F5F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#141413] mb-1">Email (tùy chọn — nhận thông báo / khôi phục MK)</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Không bắt buộc" className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D9] bg-[#F7F5F0]" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#141413] mb-1">Mật khẩu (tối thiểu 8 ký tự)</label>
            <input required minLength={8} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full px-3.5 py-2.5 text-sm border border-[#E6E2D9] bg-[#F7F5F0]" />
          </div>
        </div>

        <button disabled={submitting} type="submit" className="w-full py-3 bg-[#141413] hover:bg-[#D1432A] text-[#F7F5F0] text-xs font-sans uppercase tracking-widest font-bold transition disabled:opacity-50">
          {submitting ? 'Đang khởi tạo...' : 'Hoàn tất & Vào trang quản trị'}
        </button>
      </form>
    </div>
  );
}

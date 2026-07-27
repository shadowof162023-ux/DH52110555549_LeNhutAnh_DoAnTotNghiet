import React, { useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8080/api';

export default function AccountManagement() {
  const [tab, setTab] = useState('login');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false); // Thêm trạng thái khóa nút khi đang gọi API

  // Form Đăng nhập
  const [loginData, setLoginData] = useState({ tenDangNhap: '', matKhau: '' });

  // Form Đăng ký
  const [regStep, setRegStep] = useState(1);
  const [regData, setRegData] = useState({
    tenDangNhap: '',
    matKhau: '',
    email: '',
    hoTen: '',
    soDienThoai: '',
    diachi: '',
    otp: ''
  });

  // Form Quên mật khẩu
  const [forgotStep, setForgotStep] = useState(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetData, setResetData] = useState({ email: '', matKhauMoi: '', otp: '' });

  // Form Cập nhật profile & Đổi mật khẩu
  const [updateProfileData, setUpdateProfileData] = useState({ hoTen: '', email: '', soDienThoai: '', diachi: '', avatar: '' });
  const [passData, setPassData] = useState({ matKhauCu: '', matKhauMoi: '' });

  // 1. Đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/accounts/login`, loginData);
      setUser(res.data);
      setUpdateProfileData({
        hoTen: res.data.hoTen || '',
        email: res.data.email || '',
        soDienThoai: res.data.soDienThoai || '',
        diachi: res.data.diachi || '',
        avatar: res.data.avatar || ''
      });
      setTab('profile');
      alert('Đăng nhập thành công!');
    } catch (err) {
      alert('Đăng nhập thất bại: ' + (err.response?.data?.message || 'Sai thông tin tài khoản hoặc mật khẩu'));
    } finally {
      setLoading(false);
    }
  };

  // 2A. Đăng ký - Gửi OTP
  const handleSendRegisterOtp = async (e) => {
    e.preventDefault();
    if (loading) return; // Ngăn chặn bấm nhiều lần hoặc lặp
    if (/\s/.test(regData.tenDangNhap)) {
      alert('Tên đăng nhập không được chứa khoảng trắng!');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/register/send-otp`, {
        tenDangNhap: regData.tenDangNhap,
        email: regData.email
      });
      alert('Mã OTP đã được gửi về email của bạn!');
      setRegStep(2);
    } catch (err) {
      alert('Lỗi gửi OTP: ' + (err.response?.data?.message || 'Tên đăng nhập hoặc Email có thể đã tồn tại'));
    } finally {
      setLoading(false);
    }
  };

  // 2B. Đăng ký - Xác thực OTP hoàn tất
  const handleVerifyRegister = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/register/verify`, regData);
      alert('Đăng ký tài khoản thành công!');
      setTab('login');
      setRegStep(1);
    } catch (err) {
      alert('Xác thực thất bại: ' + (err.response?.data?.message || 'Mã OTP không chính xác'));
    } finally {
      setLoading(false);
    }
  };

  // 3A. Quên mật khẩu - Gửi OTP
  const handleSendForgotOtp = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/forgot-password/send-otp`, { email: forgotEmail });
      alert('Mã OTP khôi phục mật khẩu đã được gửi đến email!');
      setResetData(prev => ({ ...prev, email: forgotEmail }));
      setForgotStep(2);
    } catch (err) {
      alert('Không tìm thấy email hoặc lỗi hệ thống!');
    } finally {
      setLoading(false);
    }
  };

  // 3B. Quên mật khẩu - Đổi pass mới bằng OTP
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/auth/forgot-password/reset`, resetData);
      alert('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.');
      setTab('login');
      setForgotStep(1);
      setForgotEmail('');
    } catch (err) {
      alert('Mã OTP không chính xác hoặc đã hết hạn!');
    } finally {
      setLoading(false);
    }
  };

  // 4. Cập nhật Profile
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await axios.put(`${API_BASE}/accounts/${user.maTaiKhoan}`, updateProfileData);
      setUser(res.data);
      alert('Cập nhật thông tin thành công!');
    } catch (err) {
      alert('Cập nhật thất bại!');
    } finally {
      setLoading(false);
    }
  };

  // 5. Đổi mật khẩu
  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      await axios.put(`${API_BASE}/accounts/${user.maTaiKhoan}/change-password`, passData);
      alert('Đổi mật khẩu thành công!');
      setPassData({ matKhauCu: '', matKhauMoi: '' });
    } catch (err) {
      alert('Mật khẩu cũ không chính xác!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-lg border border-slate-200">
      {/* Menu Tabs */}
      <div className="flex justify-around border-b pb-4 mb-6 text-sm font-semibold">
        <button className={tab === 'login' ? 'text-blue-600 border-b-2 border-blue-600 pb-1' : 'text-slate-500 hover:text-slate-700'} onClick={() => setTab('login')}>Đăng Nhập</button>
        <button className={tab === 'register' ? 'text-blue-600 border-b-2 border-blue-600 pb-1' : 'text-slate-500 hover:text-slate-700'} onClick={() => setTab('register')}>Đăng Ký</button>
        <button className={tab === 'forgot' ? 'text-blue-600 border-b-2 border-blue-600 pb-1' : 'text-slate-500 hover:text-slate-700'} onClick={() => setTab('forgot')}>Quên Mật Khẩu</button>
        {user && <button className={tab === 'profile' ? 'text-blue-600 border-b-2 border-blue-600 pb-1' : 'text-slate-500 hover:text-slate-700'} onClick={() => setTab('profile')}>Hồ Sơ</button>}
      </div>

      {/* 1. ĐĂNG NHẬP */}
      {tab === 'login' && (
        <form onSubmit={handleLogin} className="space-y-4">
          <h2 className="text-xl font-bold text-center text-slate-800">ĐĂNG NHẬP</h2>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Tên đăng nhập:</label>
            <input type="text" required className="w-full border border-slate-300 p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
              value={loginData.tenDangNhap} onChange={e => setLoginData({...loginData, tenDangNhap: e.target.value})} placeholder="Nhập tên đăng nhập" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Mật khẩu:</label>
            <input type="password" required className="w-full border border-slate-300 p-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" 
              value={loginData.matKhau} onChange={e => setLoginData({...loginData, matKhau: e.target.value})} placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-all disabled:opacity-50">
            {loading ? 'Đang xử lý...' : 'Đăng Nhập'}
          </button>
        </form>
      )}

      {/* 2. ĐĂNG KÝ & XÁC THỰC OTP */}
      {tab === 'register' && (
        <div>
          {regStep === 1 ? (
            <form onSubmit={handleSendRegisterOtp} className="space-y-3">
              <h2 className="text-xl font-bold text-center text-slate-800 mb-2">ĐĂNG KÝ TÀI KHOẢN</h2>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Tên đăng nhập (không dấu, không khoảng trắng):</label>
                <input type="text" placeholder="Ví dụ: nguyenvana" required className="w-full border border-slate-300 p-2 rounded-lg"
                  value={regData.tenDangNhap} onChange={e => setRegData({...regData, tenDangNhap: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Email nhận mã OTP:</label>
                <input type="email" placeholder="example@gmail.com" required className="w-full border border-slate-300 p-2 rounded-lg"
                  value={regData.email} onChange={e => setRegData({...regData, email: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Mật khẩu:</label>
                <input type="password" placeholder="••••••••" required className="w-full border border-slate-300 p-2 rounded-lg"
                  value={regData.matKhau} onChange={e => setRegData({...regData, matKhau: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Họ tên:</label>
                <input type="text" placeholder="Nguyễn Văn A" required className="w-full border border-slate-300 p-2 rounded-lg"
                  value={regData.hoTen} onChange={e => setRegData({...regData, hoTen: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Số điện thoại:</label>
                <input type="text" placeholder="0912345678" required className="w-full border border-slate-300 p-2 rounded-lg"
                  value={regData.soDienThoai} onChange={e => setRegData({...regData, soDienThoai: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Địa chỉ:</label>
                <input type="text" placeholder="Hồ Chí Minh" required className="w-full border border-slate-300 p-2 rounded-lg"
                  value={regData.diachi} onChange={e => setRegData({...regData, diachi: e.target.value})} />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-emerald-600 text-white p-2.5 rounded-lg font-semibold hover:bg-emerald-700 mt-2 disabled:opacity-50">
                {loading ? 'Đang gửi...' : 'Gửi mã OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyRegister} className="space-y-4">
              <h2 className="text-xl font-bold text-center text-slate-800">XÁC THỰC OTP ĐĂNG KÝ</h2>
              <p className="text-sm text-center text-slate-600">Vui lòng kiểm tra email của bạn để lấy mã OTP.</p>
              <input type="text" placeholder="Nhập mã OTP" required className="w-full border border-slate-300 p-3 rounded-lg text-center tracking-widest font-bold text-lg"
                value={regData.otp} onChange={e => setRegData({...regData, otp: e.target.value})} />
              <button type="submit" disabled={loading} className="w-full bg-indigo-600 text-white p-2.5 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50">
                {loading ? 'Đang xác thực...' : 'Xác Nhận Đăng Ký'}
              </button>
              <button type="button" onClick={() => setRegStep(1)} className="w-full text-sm text-slate-500 hover:underline">Quay lại sửa thông tin</button>
            </form>
          )}
        </div>
      )}

      {/* 3. QUÊN MẬT KHẨU */}
      {tab === 'forgot' && (
        <div>
          {forgotStep === 1 ? (
            <form onSubmit={handleSendForgotOtp} className="space-y-4">
              <h2 className="text-xl font-bold text-center text-slate-800">QUÊN MẬT KHẨU</h2>
              <p className="text-sm text-slate-600 text-center">Nhập email tài khoản của bạn để nhận mã khôi phục.</p>
              <input type="email" placeholder="Nhập email của bạn" required className="w-full border border-slate-300 p-2.5 rounded-lg"
                value={forgotEmail} onChange={e => setForgotEmail(e.target.value)} />
              <button type="submit" disabled={loading} className="w-full bg-amber-600 text-white p-2.5 rounded-lg font-semibold hover:bg-amber-700 disabled:opacity-50">
                {loading ? 'Đang gửi...' : 'Gửi Mã OTP Khôi Phục'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <h2 className="text-xl font-bold text-center text-slate-800">ĐẶT LẠI MẬT KHẨU</h2>
              <input type="text" placeholder="Nhập mã OTP" required className="w-full border border-slate-300 p-2.5 rounded-lg text-center tracking-widest font-bold"
                value={resetData.otp} onChange={e => setResetData({...resetData, otp: e.target.value})} />
              <input type="password" placeholder="Mật khẩu mới" required className="w-full border border-slate-300 p-2.5 rounded-lg"
                value={resetData.matKhauMoi} onChange={e => setResetData({...resetData, matKhauMoi: e.target.value})} />
              <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
                {loading ? 'Đang đổi...' : 'Xác Nhận Đổi Mật Khẩu'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* 4. PROFILE & CẬP NHẬT */}
      {tab === 'profile' && user && (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b pb-3">
            <h2 className="text-lg font-bold text-slate-800">Hồ Sơ: {user.tenDangNhap}</h2>
            <button onClick={() => { setUser(null); setTab('login'); }} className="text-red-600 text-sm font-semibold hover:underline">Đăng Xuất</button>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-3">
            <h3 className="font-semibold text-slate-700 text-sm">Cập nhật thông tin cá nhân</h3>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Họ tên:</label>
              <input type="text" className="w-full border border-slate-300 p-2 rounded-lg"
                value={updateProfileData.hoTen} onChange={e => setUpdateProfileData({...updateProfileData, hoTen: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Email:</label>
              <input type="email" className="w-full border border-slate-300 p-2 rounded-lg"
                value={updateProfileData.email} onChange={e => setUpdateProfileData({...updateProfileData, email: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Số điện thoại:</label>
              <input type="text" className="w-full border border-slate-300 p-2 rounded-lg"
                value={updateProfileData.soDienThoai} onChange={e => setUpdateProfileData({...updateProfileData, soDienThoai: e.target.value})} />
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Địa chỉ:</label>
              <input type="text" className="w-full border border-slate-300 p-2 rounded-lg"
                value={updateProfileData.diachi} onChange={e => setUpdateProfileData({...updateProfileData, diachi: e.target.value})} />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-blue-600 text-white p-2.5 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
            </button>
          </form>

          <form onSubmit={handleChangePassword} className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="font-semibold text-slate-700 text-sm">Đổi mật khẩu</h3>
            <input type="password" placeholder="Mật khẩu cũ" required className="w-full border border-slate-300 p-2 rounded-lg"
              value={passData.matKhauCu} onChange={e => setPassData({...passData, matKhauCu: e.target.value})} />
            <input type="password" placeholder="Mật khẩu mới" required className="w-full border border-slate-300 p-2 rounded-lg"
              value={passData.matKhauMoi} onChange={e => setPassData({...passData, matKhauMoi: e.target.value})} />
            <button type="submit" disabled={loading} className="w-full bg-purple-600 text-white p-2.5 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50">
              {loading ? 'Đang cập nhật...' : 'Cập Nhật Mật Khẩu'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
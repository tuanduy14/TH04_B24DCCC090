// Types cho hệ thống Quản lý Sổ Văn Bằng

export type KieuDuLieu = 'string' | 'number' | 'date';

// 1. Sổ văn bằng
export interface SoVanBang {
	_id: string;
	namHoc: string; // VD: "2023-2024"
	nam: number; // VD: 2024
	soVaoSoHienTai: number; // Số vào sổ hiện tại (tự động tăng)
	trangThai: 'dang-su-dung' | 'da-dong'; // Chỉ 1 sổ đang sử dụng
	ngayTao: string;
	ngayDong?: string;
}

// 2. Quyết định tốt nghiệp
export interface QuyetDinhTotNghiep {
	_id: string;
	soQuyetDinh: string; // Số QĐ
	ngayBanHanh: string; // Date
	trichYeu: string; // Trích yếu
	soVanBangId: string; // Thuộc sổ nào
	soLuongSinhVien: number; // Tổng số SV trong đợt
	soLuotTraCuu: number; // Tracking
	ngayTao: string;
}

// 3. Cấu hình biểu mẫu (Custom fields)
export interface CauHinhBieuMau {
	_id: string;
	tenTruong: string; // VD: "Dân tộc", "Nơi sinh"
	maTruong: string; // VD: "dan_toc", "noi_sinh" (slug)
	kieuDuLieu: KieuDuLieu;
	batBuoc: boolean; // Required field?
	thuTu: number; // Thứ tự hiển thị
	moTa?: string;
	ngayTao: string;
}

// 4. Thông tin văn bằng (Sinh viên)
export interface ThongTinVanBang {
	_id: string;
	
	// Thông tin cơ bản (mặc định)
	soVaoSo: number; // Tự động tăng
	soHieuVanBang: string; // VD: "VB2024001234"
	maSinhVien: string;
	hoTen: string;
	ngaySinh: string; // Date
	
	// Liên kết
	soVanBangId: string; // Thuộc sổ nào
	quyetDinhId: string; // Thuộc quyết định nào
	
	// Custom fields (dynamic)
	duLieuMoRong: Record<string, any>; // { dan_toc: "Kinh", diem_tb: 8.5, ... }
	
	ngayTao: string;
	ngayCapNhat?: string;
}

// 5. Lượt tra cứu
export interface LuotTraCuu {
	_id: string;
	vanBangId: string;
	quyetDinhId: string;
	thoiGian: string;
	ipAddress?: string;
}

// Filter cho tra cứu
export interface TraCuuFilter {
	soHieuVanBang?: string;
	soVaoSo?: number;
	maSinhVien?: string;
	hoTen?: string;
	ngaySinh?: string;
}

// Config màu sắc
export const TRANG_THAI_SO_CONFIG = {
	'dang-su-dung': { label: 'Đang sử dụng', color: 'green' },
	'da-dong': { label: 'Đã đóng', color: 'default' },
} as const;

export const KIEU_DU_LIEU_CONFIG = {
	'string': { label: 'Chuỗi ký tự', icon: '📝' },
	'number': { label: 'Số', icon: '🔢' },
	'date': { label: 'Ngày tháng', icon: '📅' },
} as const;
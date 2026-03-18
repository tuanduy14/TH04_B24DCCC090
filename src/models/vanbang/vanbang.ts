import { useState } from 'react';
import { message } from 'antd';
import type { ThongTinVanBang, TraCuuFilter } from '../types';

const STORAGE_KEY = 'thongTinVanBang';

export default () => {
	const [vanBang, setVanBang] = useState<ThongTinVanBang[]>([]);
	const [loading, setLoading] = useState(false);

	// Load dữ liệu
	const loadData = () => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved) {
			try {
				setVanBang(JSON.parse(saved));
			} catch (error) {
				console.error('Lỗi load văn bằng:', error);
			}
		}
	};

	// Lưu dữ liệu
	const saveData = (data: ThongTinVanBang[]) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		setVanBang(data);
	};

	// Tạo số hiệu văn bằng
	const taoSoHieuVanBang = (nam: number, soVaoSo: number): string => {
		return `VB${nam}${String(soVaoSo).padStart(6, '0')}`;
	};

	// Thêm văn bằng
	const themVanBang = (
		data: Omit<ThongTinVanBang, '_id' | 'soVaoSo' | 'soHieuVanBang' | 'ngayTao'>,
		nam: number,
		soVaoSo: number
	) => {
		const soHieuVanBang = taoSoHieuVanBang(nam, soVaoSo);

		const vbMoi: ThongTinVanBang = {
			...data,
			_id: Date.now().toString(),
			soVaoSo,
			soHieuVanBang,
			ngayTao: new Date().toISOString(),
		};

		saveData([...vanBang, vbMoi]);
		message.success(`Đã thêm văn bằng ${soHieuVanBang}!`);
		return vbMoi;
	};

	// Sửa văn bằng
	const suaVanBang = (id: string, data: Partial<ThongTinVanBang>) => {
		const vbMoi = vanBang.map((vb) =>
			vb._id === id
				? { ...vb, ...data, ngayCapNhat: new Date().toISOString() }
				: vb
		);
		saveData(vbMoi);
		message.success('Đã cập nhật văn bằng!');
	};

	// Xóa văn bằng
	const xoaVanBang = (id: string) => {
		const vbMoi = vanBang.filter((vb) => vb._id !== id);
		saveData(vbMoi);
		message.success('Đã xóa văn bằng!');
	};

	// Tra cứu văn bằng (công khai)
	const traCuuVanBang = (filter: TraCuuFilter): ThongTinVanBang[] => {
		let result = [...vanBang];

		// Kiểm tra tối thiểu 2 tham số
		const soThamSo = Object.values(filter).filter((v) => v !== undefined && v !== '').length;
		if (soThamSo < 2) {
			message.warning('Vui lòng nhập ít nhất 2 tham số tìm kiếm!');
			return [];
		}

		if (filter.soHieuVanBang) {
			result = result.filter((vb) =>
				vb.soHieuVanBang.toLowerCase().includes(filter.soHieuVanBang!.toLowerCase())
			);
		}

		if (filter.soVaoSo !== undefined) {
			result = result.filter((vb) => vb.soVaoSo === filter.soVaoSo);
		}

		if (filter.maSinhVien) {
			result = result.filter((vb) =>
				vb.maSinhVien.toLowerCase().includes(filter.maSinhVien!.toLowerCase())
			);
		}

		if (filter.hoTen) {
			result = result.filter((vb) =>
				vb.hoTen.toLowerCase().includes(filter.hoTen!.toLowerCase())
			);
		}

		if (filter.ngaySinh) {
			result = result.filter((vb) => vb.ngaySinh === filter.ngaySinh);
		}

		return result;
	};

	// Lấy văn bằng theo quyết định
	const getVanBangTheoQuyetDinh = (quyetDinhId: string) => {
		return vanBang.filter((vb) => vb.quyetDinhId === quyetDinhId);
	};

	// Lấy văn bằng theo sổ
	const getVanBangTheoSo = (soVanBangId: string) => {
		return vanBang.filter((vb) => vb.soVanBangId === soVanBangId);
	};

	// Thống kê
	const thongKe = () => {
		return {
			tongSo: vanBang.length,
		};
	};

	return {
		vanBang,
		loading,
		loadData,
		themVanBang,
		suaVanBang,
		xoaVanBang,
		traCuuVanBang,
		getVanBangTheoQuyetDinh,
		getVanBangTheoSo,
		thongKe,
	};
};
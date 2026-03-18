import { useState } from 'react';
import { message } from 'antd';
import type { SoVanBang } from '../types';

const STORAGE_KEY = 'soVanBang';

export default () => {
	const [soVanBang, setSoVanBang] = useState<SoVanBang[]>([]);
	const [loading, setLoading] = useState(false);

	// Load dữ liệu
	const loadData = () => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved) {
			try {
				setSoVanBang(JSON.parse(saved));
			} catch (error) {
				console.error('Lỗi load sổ văn bằng:', error);
			}
		}
	};

	// Lưu dữ liệu
	const saveData = (data: SoVanBang[]) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		setSoVanBang(data);
	};

	// Thêm sổ mới
	const themSoVanBang = (data: Omit<SoVanBang, '_id' | 'soVaoSoHienTai' | 'ngayTao'>) => {
		// Đóng sổ cũ nếu có
		const soMoi = soVanBang.map((so) =>
			so.trangThai === 'dang-su-dung'
				? { ...so, trangThai: 'da-dong' as const, ngayDong: new Date().toISOString() }
				: so
		);

		const soVanBangMoi: SoVanBang = {
			...data,
			_id: Date.now().toString(),
			soVaoSoHienTai: 0, // Bắt đầu từ 0
			ngayTao: new Date().toISOString(),
		};

		saveData([...soMoi, soVanBangMoi]);
		message.success('Đã tạo sổ văn bằng mới!');
		return soVanBangMoi;
	};

	// Lấy sổ đang sử dụng
	const getSoDangSuDung = (): SoVanBang | undefined => {
		return soVanBang.find((so) => so.trangThai === 'dang-su-dung');
	};

	// Tăng số vào sổ
	const tangSoVaoSo = (soVanBangId: string): number => {
		const soMoi = soVanBang.map((so) =>
			so._id === soVanBangId
				? { ...so, soVaoSoHienTai: so.soVaoSoHienTai + 1 }
				: so
		);
		saveData(soMoi);
		
		const so = soMoi.find(s => s._id === soVanBangId);
		return so?.soVaoSoHienTai || 0;
	};

	// Đóng sổ
	const dongSoVanBang = (id: string) => {
		const soMoi = soVanBang.map((so) =>
			so._id === id
				? { ...so, trangThai: 'da-dong' as const, ngayDong: new Date().toISOString() }
				: so
		);
		saveData(soMoi);
		message.success('Đã đóng sổ văn bằng!');
	};

	// Xóa sổ (chỉ khi chưa có văn bằng)
	const xoaSoVanBang = (id: string) => {
		const soMoi = soVanBang.filter((so) => so._id !== id);
		saveData(soMoi);
		message.success('Đã xóa sổ văn bằng!');
	};

	return {
		soVanBang,
		loading,
		loadData,
		themSoVanBang,
		getSoDangSuDung,
		tangSoVaoSo,
		dongSoVanBang,
		xoaSoVanBang,
	};
};
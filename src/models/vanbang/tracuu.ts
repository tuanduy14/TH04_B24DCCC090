import { useState } from 'react';
import type { LuotTraCuu } from '../types';

const STORAGE_KEY = 'luotTraCuu';

export default () => {
	const [luotTraCuu, setLuotTraCuu] = useState<LuotTraCuu[]>([]);

	// Load dữ liệu
	const loadData = () => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved) {
			try {
				setLuotTraCuu(JSON.parse(saved));
			} catch (error) {
				console.error('Lỗi load lượt tra cứu:', error);
			}
		}
	};

	// Lưu dữ liệu
	const saveData = (data: LuotTraCuu[]) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		setLuotTraCuu(data);
	};

	// Ghi nhận lượt tra cứu
	const ghiNhanTraCuu = (vanBangId: string, quyetDinhId: string) => {
		const ltc: LuotTraCuu = {
			_id: Date.now().toString(),
			vanBangId,
			quyetDinhId,
			thoiGian: new Date().toISOString(),
		};

		saveData([...luotTraCuu, ltc]);
	};

	// Thống kê theo quyết định
	const thongKeTheoQuyetDinh = (quyetDinhId: string) => {
		return luotTraCuu.filter((ltc) => ltc.quyetDinhId === quyetDinhId).length;
	};

	// Thống kê theo văn bằng
	const thongKeTheoVanBang = (vanBangId: string) => {
		return luotTraCuu.filter((ltc) => ltc.vanBangId === vanBangId).length;
	};

	// Thống kê theo thời gian
	const thongKeTheoNgay = (ngayBatDau: string, ngayKetThuc: string) => {
		return luotTraCuu.filter(
			(ltc) => ltc.thoiGian >= ngayBatDau && ltc.thoiGian <= ngayKetThuc
		).length;
	};

	return {
		luotTraCuu,
		loadData,
		ghiNhanTraCuu,
		thongKeTheoQuyetDinh,
		thongKeTheoVanBang,
		thongKeTheoNgay,
	};
};
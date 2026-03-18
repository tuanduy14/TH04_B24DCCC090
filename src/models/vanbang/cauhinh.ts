import { useState } from 'react';
import { message } from 'antd';
import type { CauHinhBieuMau, KieuDuLieu } from '../types';

const STORAGE_KEY = 'cauHinhBieuMau';

// Slug hóa tên trường (VD: "Dân tộc" -> "dan_toc")
const slugify = (text: string): string => {
	return text
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/đ/g, 'd')
		.replace(/[^a-z0-9]+/g, '_')
		.replace(/^_+|_+$/g, '');
};

export default () => {
	const [cauHinh, setCauHinh] = useState<CauHinhBieuMau[]>([]);
	const [loading, setLoading] = useState(false);

	// Load dữ liệu
	const loadData = () => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved) {
			try {
				setCauHinh(JSON.parse(saved));
			} catch (error) {
				console.error('Lỗi load cấu hình:', error);
			}
		}
	};

	// Lưu dữ liệu
	const saveData = (data: CauHinhBieuMau[]) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		setCauHinh(data);
	};

	// Thêm trường mới
	const themTruong = (tenTruong: string, kieuDuLieu: KieuDuLieu, batBuoc: boolean = false, moTa?: string) => {
		const maTruong = slugify(tenTruong);

		// Kiểm tra trùng mã
		if (cauHinh.some((ch) => ch.maTruong === maTruong)) {
			message.error('Tên trường đã tồn tại!');
			return false;
		}

		const truongMoi: CauHinhBieuMau = {
			_id: Date.now().toString(),
			tenTruong,
			maTruong,
			kieuDuLieu,
			batBuoc,
			thuTu: cauHinh.length + 1,
			moTa,
			ngayTao: new Date().toISOString(),
		};

		saveData([...cauHinh, truongMoi]);
		message.success('Đã thêm trường mới!');
		return true;
	};

	// Sửa trường
	const suaTruong = (id: string, data: Partial<CauHinhBieuMau>) => {
		const chMoi = cauHinh.map((ch) =>
			ch._id === id ? { ...ch, ...data } : ch
		);
		saveData(chMoi);
		message.success('Đã cập nhật trường!');
	};

	// Xóa trường
	const xoaTruong = (id: string) => {
		const chMoi = cauHinh.filter((ch) => ch._id !== id);
		saveData(chMoi);
		message.success('Đã xóa trường!');
	};

	// Sắp xếp lại thứ tự
	const sapXepLai = (truongMoi: CauHinhBieuMau[]) => {
		const truongSapXep = truongMoi.map((t, index) => ({
			...t,
			thuTu: index + 1,
		}));
		saveData(truongSapXep);
	};

	// Lấy cấu hình theo thứ tự
	const getCauHinhSapXep = () => {
		return [...cauHinh].sort((a, b) => a.thuTu - b.thuTu);
	};

	return {
		cauHinh,
		loading,
		loadData,
		themTruong,
		suaTruong,
		xoaTruong,
		sapXepLai,
		getCauHinhSapXep,
	};
};
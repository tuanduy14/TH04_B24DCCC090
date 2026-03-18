import { useState } from 'react';
import { message } from 'antd';
import type { QuyetDinhTotNghiep } from '../types';

const STORAGE_KEY = 'quyetDinhTotNghiep';

export default () => {
	const [quyetDinh, setQuyetDinh] = useState<QuyetDinhTotNghiep[]>([]);
	const [loading, setLoading] = useState(false);

	// Load dữ liệu
	const loadData = () => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (saved) {
			try {
				setQuyetDinh(JSON.parse(saved));
			} catch (error) {
				console.error('Lỗi load quyết định:', error);
			}
		}
	};

	// Lưu dữ liệu
	const saveData = (data: QuyetDinhTotNghiep[]) => {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
		setQuyetDinh(data);
	};

	// Thêm quyết định
	const themQuyetDinh = (data: Omit<QuyetDinhTotNghiep, '_id' | 'soLuongSinhVien' | 'soLuotTraCuu' | 'ngayTao'>) => {
		const qdMoi: QuyetDinhTotNghiep = {
			...data,
			_id: Date.now().toString(),
			soLuongSinhVien: 0,
			soLuotTraCuu: 0,
			ngayTao: new Date().toISOString(),
		};

		saveData([...quyetDinh, qdMoi]);
		message.success('Đã thêm quyết định tốt nghiệp!');
		return qdMoi;
	};

	// Sửa quyết định
	const suaQuyetDinh = (id: string, data: Partial<QuyetDinhTotNghiep>) => {
		const qdMoi = quyetDinh.map((qd) =>
			qd._id === id ? { ...qd, ...data } : qd
		);
		saveData(qdMoi);
		message.success('Đã cập nhật quyết định!');
	};

	// Xóa quyết định
	const xoaQuyetDinh = (id: string) => {
		const qdMoi = quyetDinh.filter((qd) => qd._id !== id);
		saveData(qdMoi);
		message.success('Đã xóa quyết định!');
	};

	// Tăng số lượng sinh viên
	const tangSoLuongSinhVien = (id: string) => {
		const qdMoi = quyetDinh.map((qd) =>
			qd._id === id ? { ...qd, soLuongSinhVien: qd.soLuongSinhVien + 1 } : qd
		);
		saveData(qdMoi);
	};

	// Giảm số lượng sinh viên
	const giamSoLuongSinhVien = (id: string) => {
		const qdMoi = quyetDinh.map((qd) =>
			qd._id === id ? { ...qd, soLuongSinhVien: Math.max(0, qd.soLuongSinhVien - 1) } : qd
		);
		saveData(qdMoi);
	};

	// Tăng lượt tra cứu
	const tangLuotTraCuu = (id: string) => {
		const qdMoi = quyetDinh.map((qd) =>
			qd._id === id ? { ...qd, soLuotTraCuu: qd.soLuotTraCuu + 1 } : qd
		);
		saveData(qdMoi);
	};

	// Lấy quyết định theo sổ
	const getQuyetDinhTheoSo = (soVanBangId: string) => {
		return quyetDinh.filter((qd) => qd.soVanBangId === soVanBangId);
	};

	return {
		quyetDinh,
		loading,
		loadData,
		themQuyetDinh,
		suaQuyetDinh,
		xoaQuyetDinh,
		tangSoLuongSinhVien,
		giamSoLuongSinhVien,
		tangLuotTraCuu,
		getQuyetDinhTheoSo,
	};
};
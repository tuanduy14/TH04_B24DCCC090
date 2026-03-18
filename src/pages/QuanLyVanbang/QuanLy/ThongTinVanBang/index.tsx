import React, { useEffect, useState } from 'react';
import { Button, Modal, Form, Input, InputNumber, DatePicker, Select, Tag, Tooltip, Popconfirm, Card, Alert, Descriptions, Space, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';
import type { ThongTinVanBang, CauHinhBieuMau } from '../../types';

const ThongTinVanBangPage: React.FC = () => {
	const { vanBang, loadData, themVanBang, suaVanBang, xoaVanBang } = useModel('vanbang.vanbang');
	const { soVanBang, loadData: loadSo, getSoDangSuDung, tangSoVaoSo } = useModel('vanbang.sovanbang');
	const { quyetDinh, loadData: loadQD, tangSoLuongSinhVien, giamSoLuongSinhVien } = useModel('vanbang.quyetdinh');
	const { cauHinh, loadData: loadCH, getCauHinhSapXep } = useModel('vanbang.cauhinh');
	
	const [modalVisible, setModalVisible] = useState(false);
	const [modalXemVisible, setModalXemVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<ThongTinVanBang | null>(null);
	const [vbDangXem, setVbDangXem] = useState<ThongTinVanBang | null>(null);
	const [form] = Form.useForm();

	useEffect(() => {
		loadData();
		loadSo();
		loadQD();
		loadCH();
	}, []);

	const soDangSuDung = getSoDangSuDung();
	const cauHinhFields = getCauHinhSapXep();

	// ===== RENDER INPUT THEO KIỂU DỮ LIỆU =====
	const renderDynamicInput = (ch: CauHinhBieuMau) => {
		switch (ch.kieuDuLieu) {
			case 'string':
				return <Input placeholder={ch.moTa || `Nhập ${ch.tenTruong}`} />;
			
			case 'number':
				return (
					<InputNumber
						style={{ width: '100%' }}
						placeholder={ch.moTa || `Nhập ${ch.tenTruong}`}
					/>
				);
			
			case 'date':
				return (
					<DatePicker
						format="DD/MM/YYYY"
						style={{ width: '100%' }}
						placeholder={`Chọn ${ch.tenTruong}`}
					/>
				);
			
			default:
				return <Input />;
		}
	};

	// ===== FORMAT DATA TRƯỚC KHI SUBMIT =====
	const formatFormData = (values: any) => {
		const formatted: any = { ...values };

		// Format ngày sinh
		if (values.ngaySinh) {
			formatted.ngaySinh = values.ngaySinh.format('YYYY-MM-DD');
		}

		// Format các trường date trong duLieuMoRong
		if (values.duLieuMoRong) {
			Object.keys(values.duLieuMoRong).forEach((key) => {
				const value = values.duLieuMoRong[key];
				if (value && moment.isMoment(value)) {
					formatted.duLieuMoRong[key] = value.format('YYYY-MM-DD');
				}
			});
		}

		return formatted;
	};

	// ===== SET INITIAL VALUES CHO FORM (KHI EDIT) =====
	const setFormInitialValues = (data: any) => {
		const formatted: any = { ...data };

		// Format ngày sinh
		if (data.ngaySinh) {
			formatted.ngaySinh = moment(data.ngaySinh);
		}

		// Format các trường date trong duLieuMoRong
		if (data.duLieuMoRong) {
			formatted.duLieuMoRong = { ...data.duLieuMoRong };
			Object.keys(data.duLieuMoRong).forEach((key) => {
				const value = data.duLieuMoRong[key];
				// Kiểm tra nếu là date string (YYYY-MM-DD)
				if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
					formatted.duLieuMoRong[key] = moment(value);
				}
			});
		}

		return formatted;
	};

	const handleOpenModal = (record?: ThongTinVanBang) => {
		if (record) {
			setEditingRecord(record);
			const initialValues = setFormInitialValues(record);
			form.setFieldsValue(initialValues);
		} else {
			setEditingRecord(null);
			form.resetFields();
		}
		setModalVisible(true);
	};

	const handleSubmit = async () => {
		try {
			const values = await form.validateFields();
			const data = formatFormData(values);

			if (editingRecord) {
				// Sửa
				suaVanBang(editingRecord._id, data);
			} else {
				// Thêm mới
				if (!soDangSuDung) {
					message.error('Không có sổ văn bằng nào đang sử dụng!');
					return;
				}

				// Tăng số vào sổ
				const soVaoSo = tangSoVaoSo(soDangSuDung._id);

				// Thêm văn bằng
				const vbMoi = themVanBang(
					{
						...data,
						soVanBangId: soDangSuDung._id,
						duLieuMoRong: data.duLieuMoRong || {},
					},
					soDangSuDung.nam,
					soVaoSo
				);

				// Tăng số lượng SV trong quyết định
				if (vbMoi) {
					tangSoLuongSinhVien(data.quyetDinhId);
				}
			}

			setModalVisible(false);
			form.resetFields();
		} catch (error) {
			console.error('Validation failed:', error);
		}
	};

	const handleDelete = (vb: ThongTinVanBang) => {
		xoaVanBang(vb._id);
		// Giảm số lượng SV trong quyết định
		giamSoLuongSinhVien(vb.quyetDinhId);
	};

	const handleXem = (vb: ThongTinVanBang) => {
		setVbDangXem(vb);
		setModalXemVisible(true);
	};

	const getTenQuyetDinh = (qdId: string) => {
		const qd = quyetDinh.find(q => q._id === qdId);
		return qd ? qd.soQuyetDinh : 'N/A';
	};

	const getTenSo = (soId: string) => {
		const so = soVanBang.find(s => s._id === soId);
		return so ? so.namHoc : 'N/A';
	};

	return (
		<div style={{ padding: '24px' }}>
			{!soDangSuDung && (
				<Alert
					message="Chưa có sổ văn bằng đang sử dụng"
					description="Vui lòng mở sổ văn bằng mới trước khi thêm thông tin văn bằng."
					type="warning"
					showIcon
					style={{ marginBottom: 16 }}
				/>
			)}

			{cauHinhFields.length === 0 && (
				<Alert
					message="Chưa cấu hình biểu mẫu"
					description="Bạn nên cấu hình các trường thông tin trong biểu mẫu trước khi thêm văn bằng."
					type="info"
					showIcon
					style={{ marginBottom: 16 }}
				/>
			)}

			<Card
				title="Quản lý Thông tin văn bằng"
				extra={
					<Space>
						{soDangSuDung && (
							<span style={{ marginRight: 16, color: '#666' }}>
								Sổ hiện tại: <Tag color="blue">{soDangSuDung.namHoc}</Tag>
								Số vào sổ tiếp theo: <Tag color="green">{soDangSuDung.soVaoSoHienTai + 1}</Tag>
							</span>
						)}
						<Button
							type="primary"
							icon={<PlusOutlined />}
							onClick={() => handleOpenModal()}
							disabled={!soDangSuDung}
						>
							Thêm văn bằng
						</Button>
					</Space>
				}
			>
				<table style={{ width: '100%', borderCollapse: 'collapse' }}>
					<thead>
						<tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
							<th style={{ padding: '12px', textAlign: 'center', width: '8%' }}>Số vào sổ</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Số hiệu VB</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '12%' }}>MSV</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '18%' }}>Họ tên</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '12%' }}>Ngày sinh</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Quyết định</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '12%' }}>Sổ VB</th>
							<th style={{ padding: '12px', textAlign: 'center', width: '8%' }}>Thao tác</th>
						</tr>
					</thead>
					<tbody>
						{vanBang.length === 0 ? (
							<tr>
								<td colSpan={8} style={{ padding: '24px', textAlign: 'center', color: '#999' }}>
									Chưa có văn bằng nào
								</td>
							</tr>
						) : (
							vanBang.map((vb) => (
								<tr key={vb._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tag color="blue">{vb.soVaoSo}</Tag>
									</td>
									<td style={{ padding: '12px' }}>
										<code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>
											{vb.soHieuVanBang}
										</code>
									</td>
									<td style={{ padding: '12px' }}>{vb.maSinhVien}</td>
									<td style={{ padding: '12px', fontWeight: 500 }}>{vb.hoTen}</td>
									<td style={{ padding: '12px' }}>{moment(vb.ngaySinh).format('DD/MM/YYYY')}</td>
									<td style={{ padding: '12px' }}>
										<Tag color="green">{getTenQuyetDinh(vb.quyetDinhId)}</Tag>
									</td>
									<td style={{ padding: '12px' }}>{getTenSo(vb.soVanBangId)}</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tooltip title="Xem chi tiết">
											<Button
												type="link"
												icon={<EyeOutlined />}
												onClick={() => handleXem(vb)}
											/>
										</Tooltip>
										<Tooltip title="Chỉnh sửa">
											<Button
												type="link"
												icon={<EditOutlined />}
												onClick={() => handleOpenModal(vb)}
											/>
										</Tooltip>
										<Tooltip title="Xóa">
											<Popconfirm
												title="Bạn có chắc muốn xóa văn bằng này?"
												onConfirm={() => handleDelete(vb)}
												okText="Xóa"
												cancelText="Hủy"
											>
												<Button type="link" danger icon={<DeleteOutlined />} />
											</Popconfirm>
										</Tooltip>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</Card>

			{/* Modal thêm/sửa - FORM ĐỘNG */}
			<Modal
				title={editingRecord ? 'Chỉnh sửa văn bằng' : 'Thêm văn bằng mới'}
				open={modalVisible}
				onOk={handleSubmit}
				onCancel={() => {
					setModalVisible(false);
					form.resetFields();
				}}
				okText={editingRecord ? 'Cập nhật' : 'Thêm'}
				cancelText="Hủy"
				width={800}
			>
				<Form form={form} layout="vertical">
					{!editingRecord && soDangSuDung && (
						<Alert
							message={`Số vào sổ: ${soDangSuDung.soVaoSoHienTai + 1} | Số hiệu VB: VB${soDangSuDung.nam}${String(soDangSuDung.soVaoSoHienTai + 1).padStart(6, '0')}`}
							type="info"
							showIcon
							style={{ marginBottom: 16 }}
						/>
					)}

					<Form.Item
						label="Quyết định tốt nghiệp"
						name="quyetDinhId"
						rules={[{ required: true, message: 'Vui lòng chọn quyết định!' }]}
					>
						<Select placeholder="Chọn quyết định tốt nghiệp">
							{quyetDinh
								.filter(qd => soDangSuDung && qd.soVanBangId === soDangSuDung._id)
								.map((qd) => (
									<Select.Option key={qd._id} value={qd._id}>
										{qd.soQuyetDinh} - {qd.trichYeu}
									</Select.Option>
								))}
						</Select>
					</Form.Item>

					{/* 3 TRƯỜNG MẶC ĐỊNH */}
					<Form.Item
						label="Mã sinh viên"
						name="maSinhVien"
						rules={[
							{ required: true, message: 'Vui lòng nhập mã sinh viên!' },
							{ pattern: /^[A-Za-z0-9]+$/, message: 'Mã sinh viên không hợp lệ!' },
						]}
					>
						<Input placeholder="VD: SV001, 2021601234" />
					</Form.Item>

					<Form.Item
						label="Họ và tên"
						name="hoTen"
						rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
					>
						<Input placeholder="VD: Nguyễn Văn A" />
					</Form.Item>

					<Form.Item
						label="Ngày sinh"
						name="ngaySinh"
						rules={[{ required: true, message: 'Vui lòng chọn ngày sinh!' }]}
					>
						<DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} placeholder="Chọn ngày sinh" />
					</Form.Item>

					{/* CÁC TRƯỜNG ĐỘNG THEO CẤU HÌNH */}
					{cauHinhFields.map((ch) => {
						const fieldName = ['duLieuMoRong', ch.maTruong];
						const rules = ch.batBuoc
							? [{ required: true, message: `Vui lòng nhập ${ch.tenTruong}!` }]
							: [];

						return (
							<Form.Item
								key={ch._id}
								label={ch.tenTruong}
								name={fieldName}
								rules={rules}
								tooltip={ch.moTa}
							>
								{renderDynamicInput(ch)}
							</Form.Item>
						);
					})}
				</Form>
			</Modal>

			{/* Modal xem chi tiết */}
			<Modal
				title="Chi tiết văn bằng"
				open={modalXemVisible}
				onCancel={() => setModalXemVisible(false)}
				footer={[
					<Button key="close" onClick={() => setModalXemVisible(false)}>
						Đóng
					</Button>,
				]}
				width={700}
			>
				{vbDangXem && (
					<Descriptions bordered column={2}>
						<Descriptions.Item label="Số vào sổ" span={1}>
							<Tag color="blue">{vbDangXem.soVaoSo}</Tag>
						</Descriptions.Item>
						<Descriptions.Item label="Số hiệu văn bằng" span={1}>
							<code>{vbDangXem.soHieuVanBang}</code>
						</Descriptions.Item>
						<Descriptions.Item label="Mã sinh viên">{vbDangXem.maSinhVien}</Descriptions.Item>
						<Descriptions.Item label="Họ tên">{vbDangXem.hoTen}</Descriptions.Item>
						<Descriptions.Item label="Ngày sinh" span={2}>
							{moment(vbDangXem.ngaySinh).format('DD/MM/YYYY')}
						</Descriptions.Item>
						<Descriptions.Item label="Quyết định" span={2}>
							{getTenQuyetDinh(vbDangXem.quyetDinhId)}
						</Descriptions.Item>
						<Descriptions.Item label="Sổ văn bằng" span={2}>
							{getTenSo(vbDangXem.soVanBangId)}
						</Descriptions.Item>
						
						{/* Hiển thị dữ liệu mở rộng */}
						{vbDangXem.duLieuMoRong && Object.keys(vbDangXem.duLieuMoRong).length > 0 && (
							<>
								<Descriptions.Item label="Thông tin mở rộng" span={2}>
									<div style={{ fontWeight: 'bold', marginTop: '8px' }}>Các trường tùy chỉnh:</div>
								</Descriptions.Item>
								{Object.entries(vbDangXem.duLieuMoRong).map(([key, value]) => {
									const truong = cauHinhFields.find(ch => ch.maTruong === key);
									const tenTruong = truong ? truong.tenTruong : key;
									const displayValue = truong?.kieuDuLieu === 'date' && typeof value === 'string'
										? moment(value).format('DD/MM/YYYY')
										: String(value);
									
									return (
										<Descriptions.Item key={key} label={tenTruong} span={2}>
											{displayValue}
										</Descriptions.Item>
									);
								})}
							</>
						)}
					</Descriptions>
				)}
			</Modal>
		</div>
	);
};

export default ThongTinVanBangPage;
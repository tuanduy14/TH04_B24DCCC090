import React, { useEffect, useState } from 'react';
import { Button, Modal, Form, Input, Select, Tag, Tooltip, Popconfirm, Card, Space, DatePicker } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';
import type { QuyetDinhTotNghiep } from '../types';

const QuyetDinhPage: React.FC = () => {
	const { quyetDinh, loadData, themQuyetDinh, suaQuyetDinh, xoaQuyetDinh } = useModel('vanbang.quyetdinh');
	const { soVanBang, loadData: loadSo } = useModel('vanbang.sovanbang');
	
	const [modalVisible, setModalVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<QuyetDinhTotNghiep | null>(null);
	const [form] = Form.useForm();

	useEffect(() => {
		loadData();
		loadSo();
	}, []);

	const handleOpenModal = (record?: QuyetDinhTotNghiep) => {
		if (record) {
			setEditingRecord(record);
			form.setFieldsValue({
				...record,
				ngayBanHanh: moment(record.ngayBanHanh),
			});
		} else {
			setEditingRecord(null);
			form.resetFields();
		}
		setModalVisible(true);
	};

	const handleSubmit = async () => {
		try {
			const values = await form.validateFields();
			const data = {
				...values,
				ngayBanHanh: values.ngayBanHanh.format('YYYY-MM-DD'),
			};

			if (editingRecord) {
				suaQuyetDinh(editingRecord._id, data);
			} else {
				themQuyetDinh(data);
			}

			setModalVisible(false);
			form.resetFields();
		} catch (error) {
			console.error('Validation failed:', error);
		}
	};

	const getTenSo = (soId: string) => {
		const so = soVanBang.find(s => s._id === soId);
		return so ? so.namHoc : 'N/A';
	};

	return (
		<div style={{ padding: '24px' }}>
			<Card
				title="Quản lý Quyết định tốt nghiệp"
				extra={
					<Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
						Thêm quyết định
					</Button>
				}
			>
				<table style={{ width: '100%', borderCollapse: 'collapse' }}>
					<thead>
						<tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
							<th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Số QĐ</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '12%' }}>Ngày ban hành</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '30%' }}>Trích yếu</th>
							<th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Sổ văn bằng</th>
							<th style={{ padding: '12px', textAlign: 'center', width: '10%' }}>Số SV</th>
							<th style={{ padding: '12px', textAlign: 'center', width: '10%' }}>Lượt tra cứu</th>
							<th style={{ padding: '12px', textAlign: 'center', width: '8%' }}>Thao tác</th>
						</tr>
					</thead>
					<tbody>
						{quyetDinh.length === 0 ? (
							<tr>
								<td colSpan={7} style={{ padding: '24px', textAlign: 'center', color: '#999' }}>
									Chưa có quyết định nào
								</td>
							</tr>
						) : (
							quyetDinh.map((qd) => (
								<tr key={qd._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
									<td style={{ padding: '12px' }}>
										<Tag color="blue">{qd.soQuyetDinh}</Tag>
									</td>
									<td style={{ padding: '12px' }}>
										{moment(qd.ngayBanHanh).format('DD/MM/YYYY')}
									</td>
									<td style={{ padding: '12px' }}>{qd.trichYeu}</td>
									<td style={{ padding: '12px' }}>{getTenSo(qd.soVanBangId)}</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tag color="green">{qd.soLuongSinhVien}</Tag>
									</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tag color="orange">{qd.soLuotTraCuu}</Tag>
									</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tooltip title="Chỉnh sửa">
											<Button
												type="link"
												icon={<EditOutlined />}
												onClick={() => handleOpenModal(qd)}
											/>
										</Tooltip>
										<Tooltip title="Xóa">
											<Popconfirm
												title="Bạn có chắc muốn xóa quyết định này?"
												onConfirm={() => xoaQuyetDinh(qd._id)}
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

			<Modal
				title={editingRecord ? 'Chỉnh sửa quyết định' : 'Thêm quyết định tốt nghiệp'}
				open={modalVisible}
				onOk={handleSubmit}
				onCancel={() => {
					setModalVisible(false);
					form.resetFields();
				}}
				okText={editingRecord ? 'Cập nhật' : 'Thêm'}
				cancelText="Hủy"
				width={700}
			>
				<Form form={form} layout="vertical">
					<Form.Item
						label="Số quyết định"
						name="soQuyetDinh"
						rules={[{ required: true, message: 'Vui lòng nhập số quyết định!' }]}
					>
						<Input placeholder="VD: 123/QĐ-ĐT" />
					</Form.Item>

					<Form.Item
						label="Ngày ban hành"
						name="ngayBanHanh"
						rules={[{ required: true, message: 'Vui lòng chọn ngày ban hành!' }]}
					>
						<DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
					</Form.Item>

					<Form.Item
						label="Trích yếu"
						name="trichYeu"
						rules={[{ required: true, message: 'Vui lòng nhập trích yếu!' }]}
					>
						<Input.TextArea rows={3} placeholder="VD: Quyết định công nhận tốt nghiệp đợt 1 năm 2024" />
					</Form.Item>

					<Form.Item
						label="Sổ văn bằng"
						name="soVanBangId"
						rules={[{ required: true, message: 'Vui lòng chọn sổ văn bằng!' }]}
					>
						<Select placeholder="Chọn sổ văn bằng">
							{soVanBang
								.filter(s => s.trangThai === 'dang-su-dung')
								.map((so) => (
									<Select.Option key={so._id} value={so._id}>
										{so.namHoc} (Năm {so.nam})
									</Select.Option>
								))}
						</Select>
					</Form.Item>
				</Form>
			</Modal>
		</div>
	);
};

export default QuyetDinhPage;
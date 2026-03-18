import React, { useEffect, useState } from 'react';
import { Button, Modal, Form, Input, Select, Tag, Tooltip, Popconfirm, Card, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, LockOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';
import type { SoVanBang } from '../types';
import { TRANG_THAI_SO_CONFIG } from '../../types';

const SoVanBangPage: React.FC = () => {
	const { soVanBang, loadData, themSoVanBang, dongSoVanBang, xoaSoVanBang } = useModel('vanbang.sovanbang');
	const [modalVisible, setModalVisible] = useState(false);
	const [form] = Form.useForm();

	useEffect(() => {
		loadData();
	}, []);

	const handleTaoSo = async () => {
		try {
			const values = await form.validateFields();
			themSoVanBang({
				...values,
				trangThai: 'dang-su-dung' as const,
			});
			setModalVisible(false);
			form.resetFields();
		} catch (error) {
			console.error('Validation failed:', error);
		}
	};

	const handleDongSo = (id: string) => {
		dongSoVanBang(id);
	};

	return (
		<div style={{ padding: '24px' }}>
			<Card
				title="Quản lý Sổ văn bằng"
				extra={
					<Button type="primary" icon={<PlusOutlined />} onClick={() => setModalVisible(true)}>
						Mở sổ mới
					</Button>
				}
			>
				<table style={{ width: '100%', borderCollapse: 'collapse' }}>
					<thead>
						<tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
							<th style={{ padding: '12px', textAlign: 'left' }}>Năm học</th>
							<th style={{ padding: '12px', textAlign: 'center' }}>Năm</th>
							<th style={{ padding: '12px', textAlign: 'center' }}>Số vào sổ hiện tại</th>
							<th style={{ padding: '12px', textAlign: 'center' }}>Trạng thái</th>
							<th style={{ padding: '12px', textAlign: 'left' }}>Ngày tạo</th>
							<th style={{ padding: '12px', textAlign: 'left' }}>Ngày đóng</th>
							<th style={{ padding: '12px', textAlign: 'center' }}>Thao tác</th>
						</tr>
					</thead>
					<tbody>
						{soVanBang.length === 0 ? (
							<tr>
								<td colSpan={7} style={{ padding: '24px', textAlign: 'center', color: '#999' }}>
									Chưa có sổ văn bằng nào
								</td>
							</tr>
						) : (
							soVanBang.map((so) => (
								<tr key={so._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
									<td style={{ padding: '12px', fontWeight: 500 }}>{so.namHoc}</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tag color="blue">{so.nam}</Tag>
									</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tag color="green">{so.soVaoSoHienTai}</Tag>
									</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										<Tag color={TRANG_THAI_SO_CONFIG[so.trangThai].color}>
											{TRANG_THAI_SO_CONFIG[so.trangThai].label}
										</Tag>
									</td>
									<td style={{ padding: '12px' }}>
										{moment(so.ngayTao).format('DD/MM/YYYY HH:mm')}
									</td>
									<td style={{ padding: '12px' }}>
										{so.ngayDong ? moment(so.ngayDong).format('DD/MM/YYYY HH:mm') : '-'}
									</td>
									<td style={{ padding: '12px', textAlign: 'center' }}>
										{so.trangThai === 'dang-su-dung' ? (
											<Tooltip title="Đóng sổ">
												<Popconfirm
													title="Bạn có chắc muốn đóng sổ này?"
													onConfirm={() => handleDongSo(so._id)}
													okText="Đóng"
													cancelText="Hủy"
												>
													<Button
														type="link"
														danger
														icon={<LockOutlined />}
													>
														Đóng sổ
													</Button>
												</Popconfirm>
											</Tooltip>
										) : (
											<Tooltip title="Xóa">
												<Popconfirm
													title="Bạn có chắc muốn xóa?"
													onConfirm={() => xoaSoVanBang(so._id)}
													okText="Xóa"
													cancelText="Hủy"
												>
													<Button type="link" danger icon={<DeleteOutlined />} />
												</Popconfirm>
											</Tooltip>
										)}
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</Card>

			<Modal
				title="Mở sổ văn bằng mới"
				open={modalVisible}
				onOk={handleTaoSo}
				onCancel={() => {
					setModalVisible(false);
					form.resetFields();
				}}
				okText="Tạo sổ"
				cancelText="Hủy"
			>
				<Form form={form} layout="vertical">
					<Form.Item
						label="Năm học"
						name="namHoc"
						rules={[{ required: true, message: 'Vui lòng nhập năm học!' }]}
					>
						<Input placeholder="VD: 2023-2024" />
					</Form.Item>

					<Form.Item
						label="Năm"
						name="nam"
						rules={[{ required: true, message: 'Vui lòng nhập năm!' }]}
					>
						<Input type="number" placeholder="VD: 2024" />
					</Form.Item>
				</Form>
			</Modal>
		</div>
	);
};

export default SoVanBangPage;
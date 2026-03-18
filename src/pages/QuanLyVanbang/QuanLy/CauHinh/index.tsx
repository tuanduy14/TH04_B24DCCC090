import React, { useEffect, useState } from 'react';
import { Button, Modal, Form, Input, Select, Tag, Tooltip, Popconfirm, Card, Switch, Alert } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, DragOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CauHinhBieuMau, KieuDuLieu } from '../../types';
import { KIEU_DU_LIEU_CONFIG } from '../../types';

// Sortable Row component
const SortableRow: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => {
	const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
		opacity: isDragging ? 0.5 : 1,
		cursor: 'move',
	};

	return (
		<tr ref={setNodeRef} style={style} {...attributes} {...listeners}>
			{children}
		</tr>
	);
};

const CauHinhPage: React.FC = () => {
	const { cauHinh, loadData, themTruong, suaTruong, xoaTruong, sapXepLai, getCauHinhSapXep } = useModel('vanbang.cauhinh');
	
	const [modalVisible, setModalVisible] = useState(false);
	const [editingRecord, setEditingRecord] = useState<CauHinhBieuMau | null>(null);
	const [form] = Form.useForm();

	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		})
	);

	useEffect(() => {
		loadData();
	}, []);

	const handleOpenModal = (record?: CauHinhBieuMau) => {
		if (record) {
			setEditingRecord(record);
			form.setFieldsValue(record);
		} else {
			setEditingRecord(null);
			form.resetFields();
		}
		setModalVisible(true);
	};

	const handleSubmit = async () => {
		try {
			const values = await form.validateFields();

			if (editingRecord) {
				suaTruong(editingRecord._id, values);
			} else {
				const success = themTruong(values.tenTruong, values.kieuDuLieu, values.batBuoc, values.moTa);
				if (!success) return;
			}

			setModalVisible(false);
			form.resetFields();
		} catch (error) {
			console.error('Validation failed:', error);
		}
	};

	const handleDragEnd = (event: any) => {
		const { active, over } = event;
		if (active.id !== over.id) {
			const oldIndex = cauHinh.findIndex(item => item._id === active.id);
			const newIndex = cauHinh.findIndex(item => item._id === over.id);
			const newArray = arrayMove(cauHinh, oldIndex, newIndex);
			sapXepLai(newArray);
		}
	};

	const danhSachSapXep = getCauHinhSapXep();

	return (
		<div style={{ padding: '24px' }}>
			<Alert
				message="Cấu hình biểu mẫu văn bằng"
				description="Các trường được cấu hình ở đây sẽ xuất hiện trong form thêm/sửa thông tin văn bằng. Bạn có thể kéo thả để sắp xếp thứ tự hiển thị."
				type="info"
				showIcon
				style={{ marginBottom: 16 }}
			/>

			<Card
				title="Danh sách trường thông tin"
				extra={
					<Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>
						Thêm trường mới
					</Button>
				}
			>
				<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
					<table style={{ width: '100%', borderCollapse: 'collapse' }}>
						<thead>
							<tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
								<th style={{ padding: '12px', textAlign: 'center', width: '5%' }}><DragOutlined /></th>
								<th style={{ padding: '12px', textAlign: 'center', width: '8%' }}>Thứ tự</th>
								<th style={{ padding: '12px', textAlign: 'left', width: '20%' }}>Tên trường</th>
								<th style={{ padding: '12px', textAlign: 'left', width: '15%' }}>Mã trường</th>
								<th style={{ padding: '12px', textAlign: 'center', width: '12%' }}>Kiểu dữ liệu</th>
								<th style={{ padding: '12px', textAlign: 'center', width: '10%' }}>Bắt buộc</th>
								<th style={{ padding: '12px', textAlign: 'left', width: '20%' }}>Mô tả</th>
								<th style={{ padding: '12px', textAlign: 'center', width: '10%' }}>Thao tác</th>
							</tr>
						</thead>
						<SortableContext items={danhSachSapXep.map(c => c._id)} strategy={verticalListSortingStrategy}>
							<tbody>
								{danhSachSapXep.length === 0 ? (
									<tr>
										<td colSpan={8} style={{ padding: '24px', textAlign: 'center', color: '#999' }}>
											Chưa có trường nào. Hãy thêm trường mới!
										</td>
									</tr>
								) : (
									danhSachSapXep.map((ch) => (
										<SortableRow key={ch._id} id={ch._id}>
											<td style={{ padding: '12px', textAlign: 'center' }}>
												<DragOutlined style={{ cursor: 'move' }} />
											</td>
											<td style={{ padding: '12px', textAlign: 'center' }}>
												<Tag color="blue">{ch.thuTu}</Tag>
											</td>
											<td style={{ padding: '12px', fontWeight: 500 }}>{ch.tenTruong}</td>
											<td style={{ padding: '12px' }}>
												<code style={{ background: '#f0f0f0', padding: '2px 6px', borderRadius: '3px' }}>
													{ch.maTruong}
												</code>
											</td>
											<td style={{ padding: '12px', textAlign: 'center' }}>
												<Tag color={ch.kieuDuLieu === 'string' ? 'geekblue' : ch.kieuDuLieu === 'number' ? 'green' : 'orange'}>
													{KIEU_DU_LIEU_CONFIG[ch.kieuDuLieu].icon} {KIEU_DU_LIEU_CONFIG[ch.kieuDuLieu].label}
												</Tag>
											</td>
											<td style={{ padding: '12px', textAlign: 'center' }}>
												{ch.batBuoc ? (
													<Tag color="red">Bắt buộc</Tag>
												) : (
													<Tag>Không bắt buộc</Tag>
												)}
											</td>
											<td style={{ padding: '12px', color: '#666' }}>{ch.moTa || '-'}</td>
											<td style={{ padding: '12px', textAlign: 'center' }}>
												<Tooltip title="Chỉnh sửa">
													<Button
														type="link"
														icon={<EditOutlined />}
														onClick={() => handleOpenModal(ch)}
													/>
												</Tooltip>
												<Tooltip title="Xóa">
													<Popconfirm
														title="Bạn có chắc muốn xóa trường này?"
														onConfirm={() => xoaTruong(ch._id)}
														okText="Xóa"
														cancelText="Hủy"
													>
														<Button type="link" danger icon={<DeleteOutlined />} />
													</Popconfirm>
												</Tooltip>
											</td>
										</SortableRow>
									))
								)}
							</tbody>
						</SortableContext>
					</table>
				</DndContext>
			</Card>

			<Modal
				title={editingRecord ? 'Chỉnh sửa trường' : 'Thêm trường mới'}
				open={modalVisible}
				onOk={handleSubmit}
				onCancel={() => {
					setModalVisible(false);
					form.resetFields();
				}}
				okText={editingRecord ? 'Cập nhật' : 'Thêm'}
				cancelText="Hủy"
				width={600}
			>
				<Form form={form} layout="vertical">
					<Form.Item
						label="Tên trường"
						name="tenTruong"
						rules={[{ required: true, message: 'Vui lòng nhập tên trường!' }]}
						extra="Mã trường sẽ tự động được tạo từ tên trường"
					>
						<Input placeholder="VD: Dân tộc, Nơi sinh, Điểm trung bình..." disabled={!!editingRecord} />
					</Form.Item>

					<Form.Item
						label="Kiểu dữ liệu"
						name="kieuDuLieu"
						rules={[{ required: true, message: 'Vui lòng chọn kiểu dữ liệu!' }]}
					>
						<Select placeholder="Chọn kiểu dữ liệu">
							{Object.entries(KIEU_DU_LIEU_CONFIG).map(([key, config]) => (
								<Select.Option key={key} value={key}>
									{config.icon} {config.label}
								</Select.Option>
							))}
						</Select>
					</Form.Item>

					<Form.Item
						label="Bắt buộc nhập"
						name="batBuoc"
						valuePropName="checked"
					>
						<Switch checkedChildren="Có" unCheckedChildren="Không" />
					</Form.Item>

					<Form.Item label="Mô tả" name="moTa">
						<Input.TextArea rows={3} placeholder="Mô tả hoặc gợi ý nhập liệu (không bắt buộc)" />
					</Form.Item>
				</Form>
			</Modal>
		</div>
	);
};

export default CauHinhPage;
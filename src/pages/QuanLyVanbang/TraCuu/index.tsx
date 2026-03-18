import React, { useEffect, useState } from 'react';
import { Button, Form, Input, InputNumber, Card, Alert, Empty, Descriptions, Tag, Modal, DatePicker } from 'antd';
import { SearchOutlined, EyeOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import moment from 'moment';
import type { ThongTinVanBang, TraCuuFilter } from '../types';

const TraCuuPage: React.FC = () => {
	const { traCuuVanBang } = useModel('vanbang.vanbang');
	const { quyetDinh, loadData: loadQD, tangLuotTraCuu } = useModel('vanbang.quyetdinh');
	const { soVanBang, loadData: loadSo } = useModel('vanbang.sovanbang');
	const { cauHinh, loadData: loadCH } = useModel('vanbang.cauhinh');
	const { ghiNhanTraCuu } = useModel('vanbang.tracuu');
	
	const [form] = Form.useForm();
	const [ketQua, setKetQua] = useState<ThongTinVanBang[]>([]);
	const [daTimKiem, setDaTimKiem] = useState(false);
	const [modalVisible, setModalVisible] = useState(false);
	const [vbDangXem, setVbDangXem] = useState<ThongTinVanBang | null>(null);

	useEffect(() => {
		loadQD();
		loadSo();
		loadCH();
	}, []);

	const handleTraCuu = async () => {
		try {
			const values = await form.validateFields();
			
			// Format ngày sinh nếu có
			const filter: TraCuuFilter = {
				...values,
				ngaySinh: values.ngaySinh ? values.ngaySinh.format('YYYY-MM-DD') : undefined,
			};

			const result = traCuuVanBang(filter);
			setKetQua(result);
			setDaTimKiem(true);
		} catch (error) {
			console.error('Validation failed:', error);
		}
	};

	const handleXemChiTiet = (vb: ThongTinVanBang) => {
		setVbDangXem(vb);
		setModalVisible(true);
		
		// Ghi nhận lượt tra cứu
		ghiNhanTraCuu(vb._id, vb.quyetDinhId);
		tangLuotTraCuu(vb.quyetDinhId);
	};

	const getTenQuyetDinh = (qdId: string) => {
		const qd = quyetDinh.find(q => q._id === qdId);
		return qd ? qd.soQuyetDinh : 'N/A';
	};

	const getTenSo = (soId: string) => {
		const so = soVanBang.find(s => s._id === soId);
		return so ? so.namHoc : 'N/A';
	};

	const getTrichYeuQuyetDinh = (qdId: string) => {
		const qd = quyetDinh.find(q => q._id === qdId);
		return qd ? qd.trichYeu : '';
	};

	return (
		<div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
			<Card title="🔍 Tra cứu văn bằng tốt nghiệp">
				<Alert
					message="Hướng dẫn tra cứu"
					description="Vui lòng nhập ít nhất 2 tham số để tra cứu văn bằng. Kết quả chính xác hơn khi nhập nhiều thông tin."
					type="info"
					showIcon
					style={{ marginBottom: 24 }}
				/>

				<Form
					form={form}
					layout="vertical"
					onFinish={handleTraCuu}
				>
					<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
						<Form.Item label="Số hiệu văn bằng" name="soHieuVanBang">
							<Input placeholder="VD: VB2024000123" />
						</Form.Item>

						<Form.Item label="Số vào sổ" name="soVaoSo">
							<InputNumber style={{ width: '100%' }} placeholder="VD: 123" />
						</Form.Item>

						<Form.Item label="Mã sinh viên" name="maSinhVien">
							<Input placeholder="VD: SV001" />
						</Form.Item>

						<Form.Item label="Họ và tên" name="hoTen">
							<Input placeholder="VD: Nguyễn Văn A" />
						</Form.Item>

						<Form.Item label="Ngày sinh" name="ngaySinh">
							<DatePicker
								format="DD/MM/YYYY"
								style={{ width: '100%' }}
								placeholder="Chọn ngày sinh"
							/>
						</Form.Item>
					</div>

					<div style={{ textAlign: 'center', marginTop: 16 }}>
						<Button type="primary" htmlType="submit" icon={<SearchOutlined />} size="large">
							Tra cứu
						</Button>
					</div>
				</Form>
			</Card>

			{/* Kết quả tra cứu */}
			{daTimKiem && (
				<Card title={`Kết quả tra cứu (${ketQua.length})`} style={{ marginTop: 24 }}>
					{ketQua.length === 0 ? (
						<Empty description="Không tìm thấy văn bằng phù hợp" />
					) : (
						<table style={{ width: '100%', borderCollapse: 'collapse' }}>
							<thead>
								<tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
									<th style={{ padding: '12px', textAlign: 'center' }}>STT</th>
									<th style={{ padding: '12px', textAlign: 'left' }}>Số hiệu VB</th>
									<th style={{ padding: '12px', textAlign: 'left' }}>MSV</th>
									<th style={{ padding: '12px', textAlign: 'left' }}>Họ tên</th>
									<th style={{ padding: '12px', textAlign: 'left' }}>Ngày sinh</th>
									<th style={{ padding: '12px', textAlign: 'left' }}>Quyết định</th>
									<th style={{ padding: '12px', textAlign: 'center' }}>Thao tác</th>
								</tr>
							</thead>
							<tbody>
								{ketQua.map((vb, index) => (
									<tr key={vb._id} style={{ borderBottom: '1px solid #f0f0f0' }}>
										<td style={{ padding: '12px', textAlign: 'center' }}>{index + 1}</td>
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
										<td style={{ padding: '12px', textAlign: 'center' }}>
											<Button
												type="primary"
												icon={<EyeOutlined />}
												onClick={() => handleXemChiTiet(vb)}
											>
												Xem chi tiết
											</Button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</Card>
			)}

			{/* Modal xem chi tiết */}
			<Modal
				title="📜 Thông tin văn bằng tốt nghiệp"
				open={modalVisible}
				onCancel={() => setModalVisible(false)}
				footer={[
					<Button key="close" type="primary" onClick={() => setModalVisible(false)}>
						Đóng
					</Button>,
				]}
				width={800}
			>
				{vbDangXem && (
					<div>
						<Descriptions bordered column={2} size="middle">
							<Descriptions.Item label="Số vào sổ" span={1}>
								<Tag color="blue" style={{ fontSize: '16px' }}>{vbDangXem.soVaoSo}</Tag>
							</Descriptions.Item>
							<Descriptions.Item label="Số hiệu văn bằng" span={1}>
								<code style={{ fontSize: '16px', background: '#f0f0f0', padding: '4px 8px', borderRadius: '4px' }}>
									{vbDangXem.soHieuVanBang}
								</code>
							</Descriptions.Item>
							
							<Descriptions.Item label="Mã sinh viên" span={1}>
								<strong>{vbDangXem.maSinhVien}</strong>
							</Descriptions.Item>
							<Descriptions.Item label="Họ và tên" span={1}>
								<strong style={{ fontSize: '16px', color: '#1890ff' }}>{vbDangXem.hoTen}</strong>
							</Descriptions.Item>
							
							<Descriptions.Item label="Ngày sinh" span={2}>
								{moment(vbDangXem.ngaySinh).format('DD/MM/YYYY')}
							</Descriptions.Item>
							
							<Descriptions.Item label="Sổ văn bằng" span={2}>
								{getTenSo(vbDangXem.soVanBangId)}
							</Descriptions.Item>
							
							<Descriptions.Item label="Quyết định tốt nghiệp" span={2}>
								<div>
									<Tag color="green">{getTenQuyetDinh(vbDangXem.quyetDinhId)}</Tag>
									<div style={{ marginTop: '8px', color: '#666' }}>
										{getTrichYeuQuyetDinh(vbDangXem.quyetDinhId)}
									</div>
								</div>
							</Descriptions.Item>

							{/* Hiển thị dữ liệu mở rộng */}
							{vbDangXem.duLieuMoRong && Object.keys(vbDangXem.duLieuMoRong).length > 0 && (
								<>
									{Object.entries(vbDangXem.duLieuMoRong).map(([key, value]) => {
										const truong = cauHinh.find(ch => ch.maTruong === key);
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

						<Alert
							message="Thông tin văn bằng đã được xác thực"
							description="Văn bằng này được cấp bởi Trường và được quản lý trong hệ thống sổ văn bằng chính thức."
							type="success"
							showIcon
							style={{ marginTop: 16 }}
						/>
					</div>
				)}
			</Modal>
		</div>
	);
};

export default TraCuuPage;
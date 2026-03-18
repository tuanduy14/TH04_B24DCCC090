import React, { useEffect } from 'react';
import { Card, Row, Col, Statistic, Tag } from 'antd';
import { FileProtectOutlined, TeamOutlined, FileDoneOutlined, SearchOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import ColumnChart from '@/components/Chart/ColumnChart';
import type { DataChartType } from '@/components/Chart';

const DashboardPage: React.FC = () => {
	const { soVanBang, loadData: loadSo, getSoDangSuDung } = useModel('vanbang.sovanbang');
	const { quyetDinh, loadData: loadQD } = useModel('vanbang.quyetdinh');
	const { vanBang, loadData: loadVB } = useModel('vanbang.vanbang');
	const { luotTraCuu, loadData: loadTC } = useModel('vanbang.tracuu');

	useEffect(() => {
		loadSo();
		loadQD();
		loadVB();
		loadTC();
	}, []);

	const soDangSuDung = getSoDangSuDung();

	// Thống kê sinh viên theo quyết định
	const chartQuyetDinh: DataChartType = {
		title: 'Số lượng sinh viên theo quyết định tốt nghiệp',
		xAxis: quyetDinh.map(qd => qd.soQuyetDinh),
		yAxis: [[...quyetDinh.map(qd => qd.soLuongSinhVien)]],
		yLabel: ['Số sinh viên'],
		height: 350,
		colors: ['#1890ff'],
		showTotal: true,
	};

	// Thống kê lượt tra cứu theo quyết định
	const chartTraCuu: DataChartType = {
		title: 'Lượt tra cứu theo quyết định',
		xAxis: quyetDinh.map(qd => qd.soQuyetDinh),
		yAxis: [[...quyetDinh.map(qd => qd.soLuotTraCuu)]],
		yLabel: ['Lượt tra cứu'],
		height: 350,
		colors: ['#52c41a'],
		showTotal: true,
	};

	// Thống kê văn bằng theo sổ
	const chartSoVanBang: DataChartType = {
		title: 'Số lượng văn bằng theo sổ',
		xAxis: soVanBang.map(so => so.namHoc),
		yAxis: [[...soVanBang.map(so => {
			return vanBang.filter(vb => vb.soVanBangId === so._id).length;
		})]],
		yLabel: ['Số văn bằng'],
		height: 350,
		colors: ['#722ed1'],
		type: 'bar',
		showTotal: true,
	};

	return (
		<div style={{ padding: '24px' }}>
			<h2 style={{ marginBottom: 24 }}>📊 Dashboard - Tổng quan hệ thống</h2>

			{/* Thống kê tổng quan */}
			<Row gutter={16} style={{ marginBottom: 24 }}>
				<Col span={6}>
					<Card>
						<Statistic
							title="Tổng số sổ văn bằng"
							value={soVanBang.length}
							prefix={<FileProtectOutlined />}
							valueStyle={{ color: '#3f8600' }}
						/>
						{soDangSuDung && (
							<div style={{ marginTop: 8, fontSize: '12px', color: '#666' }}>
								Đang sử dụng: <Tag color="green">{soDangSuDung.namHoc}</Tag>
							</div>
						)}
					</Card>
				</Col>

				<Col span={6}>
					<Card>
						<Statistic
							title="Tổng số quyết định"
							value={quyetDinh.length}
							prefix={<FileDoneOutlined />}
							valueStyle={{ color: '#1890ff' }}
						/>
					</Card>
				</Col>

				<Col span={6}>
					<Card>
						<Statistic
							title="Tổng số văn bằng"
							value={vanBang.length}
							prefix={<TeamOutlined />}
							valueStyle={{ color: '#722ed1' }}
						/>
					</Card>
				</Col>

				<Col span={6}>
					<Card>
						<Statistic
							title="Tổng lượt tra cứu"
							value={luotTraCuu.length}
							prefix={<SearchOutlined />}
							valueStyle={{ color: '#fa8c16' }}
						/>
					</Card>
				</Col>
			</Row>

			{/* Sổ đang sử dụng */}
			{soDangSuDung && (
				<Card title="Sổ văn bằng đang sử dụng" style={{ marginBottom: 16 }}>
					<Row gutter={16}>
						<Col span={8}>
							<Statistic title="Năm học" value={soDangSuDung.namHoc} />
						</Col>
						<Col span={8}>
							<Statistic title="Năm" value={soDangSuDung.nam} />
						</Col>
						<Col span={8}>
							<Statistic
								title="Số vào sổ hiện tại"
								value={soDangSuDung.soVaoSoHienTai}
								valueStyle={{ color: '#52c41a' }}
							/>
						</Col>
					</Row>
				</Card>
			)}

			{/* Biểu đồ */}
			<Row gutter={16}>
				<Col span={12}>
					<Card style={{ marginBottom: 16 }}>
						<ColumnChart {...chartQuyetDinh} />
					</Card>
				</Col>
				<Col span={12}>
					<Card style={{ marginBottom: 16 }}>
						<ColumnChart {...chartTraCuu} />
					</Card>
				</Col>
			</Row>

			<Row gutter={16}>
				<Col span={24}>
					<Card>
						<ColumnChart {...chartSoVanBang} />
					</Card>
				</Col>
			</Row>
		</div>
	);
};

export default DashboardPage;
export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
	path: '/doan-so',
	name: 'DoanSo',
	component: './DoanSo',
	icon: 'TrophyOutlined',
},
{
	path: '/todo-list',
	name: 'TodoList',
	component: './ToDoList',
	icon: 'CheckSquareOutlined',
},
{
	path: '/oan-tu-ti',
	name: 'OanTuTi',
	component: './OanTuTi',
	icon: 'TrophyOutlined',
},
{
	path: '/quan-ly-de-thi',
	name: 'QuanLyDeThi',
	component: './QuanLyDeThi',
	icon: 'FileTextOutlined',
},
{
  path: '/quan-ly-van-bang',
  name: 'QuanLyVanBang',
  icon: 'FileProtectOutlined',
  routes: [
    {
      path: '/quan-ly-van-bang',
      redirect: '/quan-ly-van-bang/dashboard',
    },
    {
      path: '/quan-ly-van-bang/dashboard',
      name: 'Dashboard',
      component: './QuanLyVanbang/Dashboard',
    },
    {
      path: '/quan-ly-van-bang/quan-ly',
      name: 'QuanLy',
      routes: [
        {
          path: '/quan-ly-van-bang/quan-ly/so-van-bang',
          name: 'SoVanBang',
          component: './QuanLyVanbang/QuanLy/SoVanBang',
        },
        {
          path: '/quan-ly-van-bang/quan-ly/quyet-dinh',
          name: 'QuyetDinh',
          component: './QuanLyVanbang/QuanLy/QuyetDinh',
        },
        {
          path: '/quan-ly-van-bang/quan-ly/cau-hinh',
          name: 'CauHinh',
          component: './QuanLyVanbang/QuanLy/CauHinh',
        },
        {
          path: '/quan-ly-van-bang/quan-ly/thong-tin-van-bang',
          name: 'ThongTinVanBang',
          component: './QuanLyVanbang/QuanLy/ThongTinVanBang',
        },
      ],
    },
    {
      path: '/quan-ly-van-bang/tra-cuu',
      name: 'TraCuu',
      component: './QuanLyVanbang/TraCuu',
    },
  ],
},

	// DANH MUC HE THONG
	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];

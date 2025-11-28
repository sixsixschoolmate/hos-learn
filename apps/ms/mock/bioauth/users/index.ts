export default [
  {
    url: '/api/users/prelogin/',
    method: 'get',  
    timeout: 500,
    response: () => ({
      code: 200,
      data: {
        needCaptcha: false,      // 不需要验证码
        loginMethods: ['password'], // 登录方式
        // 根据你的后端实际返回字段添加其他数据
        organizationList: [
          { id: 1, name: 'Mocked Organization' }
        ],
        // 可能的其他字段
        userInfo: null, // 预登录时用户信息为空
        settings: {
          // 登录相关设置
        }
      }
    }),
  },
  {
    url: '/api/users/getAvailableOrganizations/',
    method: 'get',
    timeout: 500,
    response: () => [{ id: 1, name: 'Mocked Organization' }],
  },
  {
    url: '/api/users/login/',
    method: 'post',
    timeout: 500,
    response: () => ({
      token: 'mocked-jwt-token',
      user: {
        id: 1,
        username: 'mockuser',
        email: 'mockuser@example.com',
        is_staff: true,
        is_superuser: true,
        organization: { id: 1, name: 'Mocked Organization' },
      },
    }),
  },
]

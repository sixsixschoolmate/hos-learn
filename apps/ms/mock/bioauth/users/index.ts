export default [
  {
    url: '/api/users/getAvailableOrganizations/',
    methods: 'get',
    timeout: 500,
    response: () => [{ id: 1, name: 'Mocked Organization' }],
  },
  {
    url: '/api/users/login/',
    methods: 'post',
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

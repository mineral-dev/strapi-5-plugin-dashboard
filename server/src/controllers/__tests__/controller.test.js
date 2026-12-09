const XLSX = require('xlsx');
const controller = require('../controller').default;

jest.mock('xlsx', () => ({
  utils: {
    json_to_sheet: jest.fn().mockReturnValue({}),
    book_new: jest.fn().mockReturnValue({}),
    book_append_sheet: jest.fn(),
  },
  write: jest.fn().mockReturnValue(Buffer.from('test')),
}));

describe('Dashboard Controller', () => {
  let strapi;
  let ctx;
  let dashboardController;

  beforeEach(() => {
    strapi = {
      plugin: jest.fn().mockReturnThis(),
      service: jest.fn().mockReturnThis(),
      getWelcomeMessage: jest.fn().mockReturnValue('Welcome to Dashboard'),
      getChart: jest.fn().mockResolvedValue({ data: 'chart data' }),
      getRecentOrders: jest.fn().mockResolvedValue([
        { order_id: 'ORD001', order_status: 0, createdAt: '2024-01-01' },
        { order_id: 'ORD002', order_status: 1, createdAt: '2024-01-02' },
      ]),
      exportOrders: jest.fn().mockResolvedValue([
        { id: 1, order_id: 'ORD001', order_status: 'pending' },
        { id: 2, order_id: 'ORD002', order_status: 'paid' },
      ]),
    };

    ctx = {
      body: null,
      request: {
        query: {},
        body: {},
      },
      send: jest.fn(),
      set: jest.fn(),
    };

    dashboardController = controller({ strapi });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('index', () => {
    it('should return welcome message', () => {
      dashboardController.index(ctx);

      expect(strapi.plugin).toHaveBeenCalledWith('strapi-5-plugin-dashboard');
      expect(strapi.service).toHaveBeenCalledWith('service');
      expect(strapi.getWelcomeMessage).toHaveBeenCalled();
      expect(ctx.body).toBe('Welcome to Dashboard');
    });
  });

  describe('getChartController', () => {
    it('should return chart data successfully', async () => {
      ctx.request.query = { start: '2024-01-01', end: '2024-01-31', orderType: 'all' };

      await dashboardController.getChartController(ctx);

      expect(strapi.getChart).toHaveBeenCalledWith({
        start: '2024-01-01',
        end: '2024-01-31',
        orderType: 'all',
        tzOffset: undefined,
      });
      expect(ctx.body).toEqual({ data: 'chart data' });
    });

    it('should handle errors and return 500 status', async () => {
      ctx.request.query = { start: '2024-01-01', end: '2024-01-31' };
      const errorMessage = 'Chart service error';
      strapi.getChart.mockRejectedValue(new Error(errorMessage));

      await dashboardController.getChartController(ctx);

      expect(ctx.send).toHaveBeenCalledWith({ message: errorMessage }, 500);
    });
  });

  describe('ExportController', () => {
    it('should export orders to Excel successfully', async () => {
      ctx.request.body = { start: '2024-01-01', end: '2024-01-31', status: 'all' };

      await dashboardController.ExportController(ctx);

      expect(strapi.exportOrders).toHaveBeenCalledWith({
        start: '2024-01-01',
        end: '2024-01-31',
        status: null,
      });
      expect(XLSX.utils.json_to_sheet).toHaveBeenCalled();
      expect(XLSX.utils.book_new).toHaveBeenCalled();
      expect(XLSX.utils.book_append_sheet).toHaveBeenCalled();
      expect(XLSX.write).toHaveBeenCalled();
      expect(ctx.set).toHaveBeenCalledWith(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      expect(ctx.set).toHaveBeenCalledWith(
        'Content-Disposition',
        'attachment; filename="orders_20240101-20240131.xlsx"'
      );
      expect(ctx.body).toBeInstanceOf(Buffer);
    });

    it('should handle export errors', async () => {
      ctx.request.body = { start: '2024-01-01', end: '2024-01-31' };
      const errorMessage = 'Export service error';
      strapi.exportOrders.mockRejectedValue(new Error(errorMessage));

      await dashboardController.ExportController(ctx);

      expect(ctx.send).toHaveBeenCalledWith({ message: errorMessage }, 500);
    });
  });

  describe('getOrdersController', () => {
    it('should fetch recent orders successfully', async () => {
      ctx.request.query = { limit: '15', status: '1', q: 'ORD' };

      await dashboardController.getOrdersController(ctx);

      expect(strapi.getRecentOrders).toHaveBeenCalledWith({
        limit: '15',
        status: '1',
        q: 'ORD',
        orderType: undefined,
      });
      expect(ctx.body).toEqual([
        { order_id: 'ORD001', order_status: 0, createdAt: '2024-01-01' },
        { order_id: 'ORD002', order_status: 1, createdAt: '2024-01-02' },
      ]);
    });

    it('should handle order fetching errors', async () => {
      const errorMessage = 'Database error';
      strapi.getRecentOrders.mockRejectedValue(new Error(errorMessage));

      await dashboardController.getOrdersController(ctx);

      expect(ctx.send).toHaveBeenCalledWith({ message: errorMessage }, 500);
    });
  });
});

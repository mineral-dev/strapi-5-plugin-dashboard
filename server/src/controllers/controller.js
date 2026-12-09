const XLSX = require('xlsx');
const dayjs = require('dayjs');

const controller = ({ strapi }) => ({
  index(ctx) {
    ctx.body = strapi
      .plugin('strapi-5-plugin-dashboard')
      .service('service')
      .getWelcomeMessage();
  },

  async getChartController(ctx) {
    const { start, end, orderType, tzOffset } = ctx.request.query;
    try {
      ctx.body = await strapi
        .plugin('strapi-5-plugin-dashboard')
        .service('service')
        .getChart({ start, end, orderType, tzOffset });
    } catch (error) {
      ctx.send({ message: error.message }, 500);
    }
  },

  async ExportController(ctx) {
    const { start, end, status, orderType, tzOffset } = ctx.request.body || {};
    try {
      const normalizedStatus = status === 'all' || status === undefined ? null : status;
      const entry_order = await strapi
        .plugin('strapi-5-plugin-dashboard')
        .service('service')
        .exportOrders({
          start,
          end,
          status: normalizedStatus,
          ...(orderType ? { orderType } : {}),
          ...(tzOffset !== undefined ? { tzOffset } : {}),
        });

      const worksheet = XLSX.utils.json_to_sheet(entry_order);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Orders');

      const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

      const startSlug = start && dayjs(start).isValid() ? dayjs(start).format('YYYYMMDD') : 'all';
      const endSlug = end && dayjs(end).isValid() ? dayjs(end).format('YYYYMMDD') : 'now';
      const statusSlug = normalizedStatus !== null && normalizedStatus !== '' ? `_status-${normalizedStatus}` : '';
      const filename = `orders_${startSlug}-${endSlug}${statusSlug}.xlsx`;

      ctx.set(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      ctx.set('Content-Disposition', `attachment; filename="${filename}"`);
      ctx.body = buffer;
    } catch (error) {
      ctx.send({ message: error.message }, 500);
    }
  },

  async getOrdersController(ctx) {
    const { limit, status, q, orderType } = ctx.request.query || {};
    try {
      ctx.body = await strapi
        .plugin('strapi-5-plugin-dashboard')
        .service('service')
        .getRecentOrders({ limit, status, q, orderType });
    } catch (error) {
      ctx.send({ message: error.message }, 500);
    }
  },
});

export default controller;

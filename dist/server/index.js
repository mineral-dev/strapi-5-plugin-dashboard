"use strict";
const dayjs$1 = require("dayjs");
const customParseFormat = require("dayjs/plugin/customParseFormat");
const utc = require("dayjs/plugin/utc");
const _interopDefault = (e) => e && e.__esModule ? e : { default: e };
const dayjs__default = /* @__PURE__ */ _interopDefault(dayjs$1);
const customParseFormat__default = /* @__PURE__ */ _interopDefault(customParseFormat);
const utc__default = /* @__PURE__ */ _interopDefault(utc);
const bootstrap = ({ strapi }) => {
};
const destroy = ({ strapi }) => {
};
const register = ({ strapi }) => {
};
const config = {
  default: {},
  validator() {
  }
};
const contentTypes = {};
const XLSX = require("xlsx");
const dayjs = require("dayjs");
const controller = ({ strapi }) => ({
  index(ctx) {
    ctx.body = strapi.plugin("strapi-5-plugin-dashboard").service("service").getWelcomeMessage();
  },
  async getChartController(ctx) {
    const { start, end, orderType, tzOffset } = ctx.request.query;
    try {
      ctx.body = await strapi.plugin("strapi-5-plugin-dashboard").service("service").getChart({ start, end, orderType, tzOffset });
    } catch (error) {
      ctx.send({ message: error.message }, 500);
    }
  },
  async ExportController(ctx) {
    const { start, end, status, orderType, tzOffset } = ctx.request.body || {};
    try {
      const normalizedStatus = status === "all" || status === void 0 ? null : status;
      const entry_order = await strapi.plugin("strapi-5-plugin-dashboard").service("service").exportOrders({
        start,
        end,
        status: normalizedStatus,
        ...orderType ? { orderType } : {},
        ...tzOffset !== void 0 ? { tzOffset } : {}
      });
      const worksheet = XLSX.utils.json_to_sheet(entry_order);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Orders");
      const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      const startSlug = start && dayjs(start).isValid() ? dayjs(start).format("YYYYMMDD") : "all";
      const endSlug = end && dayjs(end).isValid() ? dayjs(end).format("YYYYMMDD") : "now";
      const statusSlug = normalizedStatus !== null && normalizedStatus !== "" ? `_status-${normalizedStatus}` : "";
      const filename = `orders_${startSlug}-${endSlug}${statusSlug}.xlsx`;
      ctx.set(
        "Content-Type",
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      ctx.set("Content-Disposition", `attachment; filename="${filename}"`);
      ctx.body = buffer;
    } catch (error) {
      ctx.send({ message: error.message }, 500);
    }
  },
  async getOrdersController(ctx) {
    const { limit, status, q, orderType } = ctx.request.query || {};
    try {
      ctx.body = await strapi.plugin("strapi-5-plugin-dashboard").service("service").getRecentOrders({ limit, status, q, orderType });
    } catch (error) {
      ctx.send({ message: error.message }, 500);
    }
  }
});
const controllers = {
  controller
};
const middlewares = {};
const policies = {};
const contentAPIRoutes = [
  {
    method: "GET",
    path: "/",
    // name of the controller file & the method.
    handler: "controller.index",
    config: {
      policies: []
    }
  },
  {
    method: "GET",
    path: "/chart",
    handler: "controller.getChartController",
    config: {
      auth: false,
      policies: []
    }
  },
  {
    method: "GET",
    path: "/orders",
    handler: "controller.getOrdersController",
    config: {
      auth: false,
      policies: []
    }
  },
  {
    method: "POST",
    path: "/export-orders",
    handler: "controller.ExportController",
    config: {
      auth: false,
      policies: []
    }
  }
];
const routes = {
  "content-api": {
    type: "content-api",
    routes: contentAPIRoutes
  }
};
dayjs__default.default.extend(customParseFormat__default.default);
dayjs__default.default.extend(utc__default.default);
const LOW_STOCK_THRESHOLD = 5;
const STATUS_DEFINITIONS = [
  { code: 0, key: "pending", label: "Pending", tone: "warning" },
  { code: 1, key: "paid", label: "Paid", tone: "success" },
  { code: 2, key: "shipped", label: "Shipped", tone: "primary" },
  { code: 999, key: "verification", label: "Need Verification", tone: "alternative" },
  { code: 3, key: "canceled", label: "Canceled", tone: "danger" },
  { code: 5, key: "canceled_admin", label: "Canceled Admin", tone: "danger" },
  { code: 4, key: "expired", label: "Expired", tone: "neutral" }
];
const REVENUE_STATUSES = /* @__PURE__ */ new Set([1, 2]);
const CANCELED_STATUSES = /* @__PURE__ */ new Set([3, 5]);
const LOST_STATUSES = /* @__PURE__ */ new Set([3, 4, 5]);
const ORDER_ANALYTICS_FIELDS = [
  "order_id",
  "order_status",
  "createdAt",
  "updatedAt",
  "grand_total",
  "total",
  "discount",
  "shipping_cost",
  "insurance_amount",
  "admin_fee",
  "transaction_fee",
  "promo_code",
  "is_po",
  "is_fulfilled",
  "printed_is",
  "airwaybill_no",
  "shipping_service",
  "payment_type",
  "payment_gateway",
  "bank",
  "city",
  "province",
  "name",
  "email",
  "paid_at",
  "shipped_at"
];
const getStatus = (data = 0) => {
  const data_status = {
    0: "pending",
    1: "paid",
    2: "shipped",
    3: "canceled",
    4: "expired",
    5: "canceled-admin",
    999: "Need Verification"
  };
  return data_status[Number(data)] || "unknown";
};
const toNumber = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};
const parseLocationLabel = (raw) => {
  if (!raw) return "";
  const str = String(raw).trim();
  if (!str) return "";
  if (!str.includes("||")) return str;
  const parts = str.split("||").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return "";
  const nonNumeric = parts.find((p) => !/^\d+$/.test(p));
  return nonNumeric || parts[parts.length - 1];
};
const parseVariantLabel = (rawOptions) => {
  if (!rawOptions) return "";
  let parsed = rawOptions;
  if (typeof rawOptions === "string") {
    try {
      parsed = JSON.parse(rawOptions);
    } catch {
      return rawOptions;
    }
  }
  if (!Array.isArray(parsed)) return "";
  return parsed.map((item) => item?.option?.name || item?.option?.slug || "").filter(Boolean).join(" / ");
};
const formatPaymentMethod = (order) => {
  const bank = String(order?.bank || "").trim();
  const type = String(order?.payment_type || "").trim();
  const gateway = String(order?.payment_gateway || "").trim();
  const prettyTypeMap = {
    bank_transfer: "Bank Transfer",
    virtual_account: "Virtual Account",
    credit_card: "Credit Card",
    qris: "QRIS",
    gopay: "GoPay",
    shopeepay: "ShopeePay",
    cstore: "Convenience Store",
    echannel: "Mandiri Bill",
    permata: "Permata VA",
    akulaku: "Akulaku",
    kredivo: "Kredivo"
  };
  if (bank) {
    const bankUpper = bank.toUpperCase();
    if (type === "bank_transfer" || type === "virtual_account" || type === "echannel") {
      return `${bankUpper} VA`;
    }
    if (type === "credit_card") {
      return `${bankUpper} Card`;
    }
    return bankUpper;
  }
  if (type) {
    const normalized = type.toLowerCase();
    if (prettyTypeMap[normalized]) return prettyTypeMap[normalized];
    return type.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
  if (gateway) {
    return gateway.replace(/[_-]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return "Unspecified";
};
const calcDelta = (current, previous) => {
  const curr = toNumber(current);
  const prev = toNumber(previous);
  const change = curr - prev;
  let percentChange = null;
  if (prev > 0) {
    percentChange = Number((change / prev * 100).toFixed(1));
  } else if (curr > 0) {
    percentChange = 100;
  } else {
    percentChange = 0;
  }
  const trend = change > 0 ? "up" : change < 0 ? "down" : "flat";
  return {
    current: curr,
    previous: prev,
    change,
    percentChange,
    trend
  };
};
const buildOrderTypeFilter = (orderType) => {
  if (orderType === "po") {
    return { is_po: { $eq: true } };
  }
  if (orderType === "ready") {
    return {
      $or: [{ is_po: { $eq: false } }, { is_po: { $null: true } }]
    };
  }
  return null;
};
const parseBoundaryDate = (raw, boundary, tzOffsetMin = 0) => {
  if (!raw) {
    const nowShifted = dayjs__default.default.utc().add(tzOffsetMin, "minute");
    return boundary === "start" ? nowShifted.startOf("day") : nowShifted.endOf("day");
  }
  const str = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    const parsed2 = dayjs__default.default.utc(`${str}T00:00:00.000Z`);
    return boundary === "start" ? parsed2.startOf("day") : parsed2.endOf("day");
  }
  const parsed = dayjs__default.default.utc(str);
  if (!parsed.isValid()) {
    const nowShifted = dayjs__default.default.utc().add(tzOffsetMin, "minute");
    return boundary === "start" ? nowShifted.startOf("day") : nowShifted.endOf("day");
  }
  const shifted = parsed.add(tzOffsetMin, "minute");
  return boundary === "start" ? shifted.startOf("day") : shifted.endOf("day");
};
const toUtcISOFromShifted = (shiftedDayjs, tzOffsetMin = 0) => shiftedDayjs.subtract(tzOffsetMin, "minute").toISOString();
const buildDateBuckets = (startDate, endDate, tzOffsetMin = 0) => {
  const durationDays = endDate.diff(startDate, "day") + 1;
  const shiftTs = (createdAt) => dayjs__default.default.utc(createdAt).add(tzOffsetMin, "minute");
  if (durationDays <= 1) {
    const buckets2 = [];
    for (let h = 0; h < 24; h += 1) {
      const key = String(h).padStart(2, "0");
      buckets2.push({
        key,
        label: `${key}:00`,
        fullLabel: `${startDate.format("D MMM YYYY")} ${key}:00`,
        revenue: 0,
        revenuePaid: 0,
        revenueShipped: 0,
        discount: 0,
        orders: 0,
        successfulOrders: 0,
        pending: 0,
        paid: 0,
        shipped: 0,
        canceled: 0,
        expired: 0,
        verification: 0,
        itemsSold: 0
      });
    }
    return {
      granularity: "hour",
      buckets: buckets2,
      getBucketKey: (createdAt) => String(shiftTs(createdAt).hour()).padStart(2, "0")
    };
  }
  if (durationDays > 120) {
    const buckets2 = [];
    let cursor2 = startDate.startOf("month");
    const endMonth = endDate.startOf("month");
    while (cursor2.isBefore(endMonth) || cursor2.isSame(endMonth, "month")) {
      buckets2.push({
        key: cursor2.format("YYYY-MM"),
        label: cursor2.format("MMM YYYY"),
        fullLabel: cursor2.format("MMMM YYYY"),
        revenue: 0,
        revenuePaid: 0,
        revenueShipped: 0,
        discount: 0,
        orders: 0,
        successfulOrders: 0,
        pending: 0,
        paid: 0,
        shipped: 0,
        canceled: 0,
        expired: 0,
        verification: 0,
        itemsSold: 0
      });
      cursor2 = cursor2.add(1, "month");
    }
    return {
      granularity: "month",
      buckets: buckets2,
      getBucketKey: (createdAt) => shiftTs(createdAt).format("YYYY-MM")
    };
  }
  const buckets = [];
  let cursor = startDate.startOf("day");
  while (cursor.isBefore(endDate) || cursor.isSame(endDate, "day")) {
    buckets.push({
      key: cursor.format("YYYY-MM-DD"),
      label: cursor.format("D MMM"),
      fullLabel: cursor.format("D MMM YYYY"),
      revenue: 0,
      revenuePaid: 0,
      revenueShipped: 0,
      discount: 0,
      orders: 0,
      successfulOrders: 0,
      pending: 0,
      paid: 0,
      shipped: 0,
      canceled: 0,
      expired: 0,
      verification: 0,
      itemsSold: 0
    });
    cursor = cursor.add(1, "day");
  }
  return {
    granularity: "day",
    buckets,
    getBucketKey: (createdAt) => shiftTs(createdAt).format("YYYY-MM-DD")
  };
};
const summarizePeriodBasics = (orders = []) => {
  let revenue = 0;
  let successfulOrders = 0;
  let itemsSold = 0;
  const totalOrders = orders.length;
  for (const order of orders) {
    const status = Number(order?.order_status ?? 0);
    if (REVENUE_STATUSES.has(status)) {
      revenue += toNumber(order?.grand_total);
      successfulOrders += 1;
      for (const item of order?.order_item || []) {
        itemsSold += toNumber(item?.qty);
      }
    }
  }
  const aov = successfulOrders > 0 ? Math.round(revenue / successfulOrders) : 0;
  const conversionRate = totalOrders > 0 ? Number((successfulOrders / totalOrders * 100).toFixed(1)) : 0;
  return {
    revenue,
    totalOrders,
    successfulOrders,
    itemsSold,
    aov,
    conversionRate
  };
};
const service = ({ strapi }) => ({
  getWelcomeMessage() {
    return "Welcome to Strapi 🚀";
  },
  async fetchInventoryHealth() {
    try {
      const rows = await strapi.db.query("api::product.product").findMany({
        select: ["id", "documentId", "publishedAt"],
        populate: {
          variants: {
            select: ["id", "sku", "stock"]
          }
        }
      });
      const grouped = /* @__PURE__ */ new Map();
      for (const row of rows || []) {
        const docId = row.documentId || String(row.id);
        if (!grouped.has(docId)) {
          grouped.set(docId, { published: null, draft: null });
        }
        const bucket = grouped.get(docId);
        if (row.publishedAt) bucket.published = row;
        else bucket.draft = row;
      }
      let totalProducts = 0;
      let totalSkus = 0;
      let totalUnits = 0;
      let lowStockSkus = 0;
      let outOfStockSkus = 0;
      for (const bucket of grouped.values()) {
        const primary = bucket.published || bucket.draft;
        if (!primary) continue;
        totalProducts += 1;
        for (const v of primary.variants || []) {
          const stock = toNumber(v.stock);
          totalSkus += 1;
          totalUnits += stock;
          if (stock <= 0) outOfStockSkus += 1;
          else if (stock <= LOW_STOCK_THRESHOLD) lowStockSkus += 1;
        }
      }
      return {
        totalProducts,
        totalSkus,
        totalUnits,
        lowStockSkus,
        outOfStockSkus,
        lowStockThreshold: LOW_STOCK_THRESHOLD
      };
    } catch (error) {
      strapi.log?.warn?.(`[dashboard] fetchInventoryHealth skipped: ${error.message}`);
      return null;
    }
  },
  async fetchCustomerSnapshot(startISO, endISO) {
    try {
      const [totalRegisteredUsers, newUsersInPeriod] = await Promise.all([
        strapi.db.query("plugin::users-permissions.user").count().catch(() => 0),
        strapi.db.query("plugin::users-permissions.user").count({
          where: {
            createdAt: { $between: [startISO, endISO] }
          }
        }).catch(() => 0)
      ]);
      return { totalRegisteredUsers, newUsersInPeriod };
    } catch {
      return { totalRegisteredUsers: 0, newUsersInPeriod: 0 };
    }
  },
  async getChart({ start, end, orderType = "all", tzOffset = 0 } = {}) {
    const tzOffsetMin = Number.isFinite(Number(tzOffset)) ? Number(tzOffset) : 0;
    let startDate = start ? parseBoundaryDate(start, "start", tzOffsetMin) : dayjs__default.default.utc().add(tzOffsetMin, "minute").subtract(6, "day").startOf("day");
    let endDate = end ? parseBoundaryDate(end, "end", tzOffsetMin) : dayjs__default.default.utc().add(tzOffsetMin, "minute").endOf("day");
    if (startDate.isAfter(endDate)) {
      const tmp = startDate;
      startDate = endDate.startOf("day");
      endDate = tmp.endOf("day");
    }
    const durationDays = Math.max(1, endDate.diff(startDate, "day") + 1);
    const prevEndDate = startDate.subtract(1, "millisecond");
    const prevStartDate = startDate.subtract(durationDays, "day").startOf("day");
    const startISO = toUtcISOFromShifted(startDate, tzOffsetMin);
    const endISO = toUtcISOFromShifted(endDate, tzOffsetMin);
    const prevStartISO = toUtcISOFromShifted(prevStartDate, tzOffsetMin);
    const prevEndISO = toUtcISOFromShifted(prevEndDate, tzOffsetMin);
    const typeFilter = buildOrderTypeFilter(orderType);
    const buildFilters = (fromISO, toISO) => {
      const conditions = [{ createdAt: { $between: [fromISO, toISO] } }];
      if (typeFilter) conditions.push(typeFilter);
      return conditions.length === 1 ? conditions[0] : { $and: conditions };
    };
    const [currentOrders, previousOrders, inventory, customerMeta] = await Promise.all([
      strapi.documents("api::order.order").findMany({
        filters: buildFilters(startISO, endISO),
        fields: ORDER_ANALYTICS_FIELDS,
        populate: { order_item: true },
        sort: "createdAt:asc"
      }),
      strapi.documents("api::order.order").findMany({
        filters: buildFilters(prevStartISO, prevEndISO),
        fields: ["order_status", "grand_total", "createdAt", "is_po"],
        populate: { order_item: true }
      }),
      this.fetchInventoryHealth(),
      this.fetchCustomerSnapshot(startISO, endISO)
    ]);
    const ordersList = Array.isArray(currentOrders) ? currentOrders : [];
    const prevOrdersList = Array.isArray(previousOrders) ? previousOrders : [];
    const { granularity, buckets, getBucketKey } = buildDateBuckets(
      startDate,
      endDate,
      tzOffsetMin
    );
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    const statusAgg = new Map(
      STATUS_DEFINITIONS.map((def) => [def.code, { ...def, count: 0, revenue: 0 }])
    );
    let revenue = 0;
    let revenuePaidOnly = 0;
    let revenueShippedOnly = 0;
    let pendingRevenue = 0;
    let lostRevenue = 0;
    let verificationRevenue = 0;
    let productSales = 0;
    let shippingRevenue = 0;
    let insuranceAndFees = 0;
    let totalDiscount = 0;
    let successfulOrders = 0;
    let itemsSold = 0;
    let paidWithoutAwb = 0;
    let paidWithAwb = 0;
    let paidUnprinted = 0;
    let fulfilledCount = 0;
    const orderTypeSplit = {
      readyStock: { orders: 0, successfulOrders: 0, revenue: 0, items: 0 },
      preOrder: { orders: 0, successfulOrders: 0, revenue: 0, items: 0 }
    };
    const buyerCounts = /* @__PURE__ */ new Map();
    const productMap = /* @__PURE__ */ new Map();
    const paymentMap = /* @__PURE__ */ new Map();
    const shippingMap = /* @__PURE__ */ new Map();
    const cityMap = /* @__PURE__ */ new Map();
    const promoMap = /* @__PURE__ */ new Map();
    for (const order of ordersList) {
      const status = Number(order?.order_status ?? 0);
      const grandTotal = toNumber(order?.grand_total);
      const subtotal = toNumber(order?.total);
      const shippingCost = toNumber(order?.shipping_cost);
      const discount = toNumber(order?.discount);
      const extraFees = toNumber(order?.insurance_amount) + toNumber(order?.admin_fee) + toNumber(order?.transaction_fee);
      const isPo = Boolean(order?.is_po);
      const orderItems = Array.isArray(order?.order_item) ? order.order_item : [];
      const orderQty = orderItems.reduce((sum, item) => sum + toNumber(item?.qty), 0);
      const statusEntry = statusAgg.get(status);
      if (statusEntry) {
        statusEntry.count += 1;
        statusEntry.revenue += grandTotal;
      }
      const typeBucket = isPo ? orderTypeSplit.preOrder : orderTypeSplit.readyStock;
      typeBucket.orders += 1;
      const bucketKey = getBucketKey(order.createdAt);
      const bucket = bucketMap.get(bucketKey);
      if (bucket) {
        bucket.orders += 1;
        if (status === 0) bucket.pending += 1;
        else if (status === 1) bucket.paid += 1;
        else if (status === 2) bucket.shipped += 1;
        else if (status === 4) bucket.expired += 1;
        else if (status === 999) bucket.verification += 1;
        else if (CANCELED_STATUSES.has(status)) bucket.canceled += 1;
      }
      if (status === 0) pendingRevenue += grandTotal;
      else if (status === 999) verificationRevenue += grandTotal;
      else if (LOST_STATUSES.has(status)) lostRevenue += grandTotal;
      if (status === 1) {
        if (order?.airwaybill_no && String(order.airwaybill_no).trim() !== "") {
          paidWithAwb += 1;
        } else {
          paidWithoutAwb += 1;
        }
        if (!order?.printed_is) {
          paidUnprinted += 1;
        }
      }
      if (order?.is_fulfilled || status === 2) {
        fulfilledCount += 1;
      }
      if (REVENUE_STATUSES.has(status)) {
        successfulOrders += 1;
        revenue += grandTotal;
        if (status === 1) revenuePaidOnly += grandTotal;
        if (status === 2) revenueShippedOnly += grandTotal;
        productSales += subtotal;
        shippingRevenue += shippingCost;
        insuranceAndFees += extraFees;
        totalDiscount += discount;
        itemsSold += orderQty;
        typeBucket.successfulOrders += 1;
        typeBucket.revenue += grandTotal;
        typeBucket.items += orderQty;
        if (bucket) {
          bucket.revenue += grandTotal;
          if (status === 1) bucket.revenuePaid += grandTotal;
          if (status === 2) bucket.revenueShipped += grandTotal;
          bucket.discount += discount;
          bucket.successfulOrders += 1;
          bucket.itemsSold += orderQty;
        }
        const buyerKey = String(order?.email || order?.name || "").trim().toLowerCase();
        if (buyerKey) {
          buyerCounts.set(buyerKey, (buyerCounts.get(buyerKey) || 0) + 1);
        }
        const payLabel = formatPaymentMethod(order);
        const payRow = paymentMap.get(payLabel) || { label: payLabel, orders: 0, revenue: 0 };
        payRow.orders += 1;
        payRow.revenue += grandTotal;
        paymentMap.set(payLabel, payRow);
        const courierLabel = String(order?.shipping_service || "").trim().toUpperCase() || "Unspecified";
        const shipRow = shippingMap.get(courierLabel) || {
          service: courierLabel,
          orders: 0,
          shippingCost: 0,
          revenue: 0
        };
        shipRow.orders += 1;
        shipRow.shippingCost += shippingCost;
        shipRow.revenue += grandTotal;
        shippingMap.set(courierLabel, shipRow);
        const cityName = parseLocationLabel(order?.city) || "Unspecified";
        const provinceName = parseLocationLabel(order?.province) || "";
        const cityKey = `${cityName.toLowerCase()}::${provinceName.toLowerCase()}`;
        const cityRow = cityMap.get(cityKey) || {
          city: cityName,
          province: provinceName,
          orders: 0,
          revenue: 0
        };
        cityRow.orders += 1;
        cityRow.revenue += grandTotal;
        cityMap.set(cityKey, cityRow);
        const promoCode = String(order?.promo_code || "").trim().toUpperCase();
        if (promoCode) {
          const promoRow = promoMap.get(promoCode) || {
            code: promoCode,
            uses: 0,
            totalDiscount: 0,
            attributedRevenue: 0
          };
          promoRow.uses += 1;
          promoRow.totalDiscount += discount;
          promoRow.attributedRevenue += grandTotal;
          promoMap.set(promoCode, promoRow);
        }
        const seenProductKeys = /* @__PURE__ */ new Set();
        for (const item of orderItems) {
          const sku = String(item?.sku || "").trim();
          const name = String(item?.name || sku || "Unnamed Product").trim();
          const variant = parseVariantLabel(item?.options);
          const itemKey = sku ? sku.toLowerCase() : `${name.toLowerCase()}::${variant.toLowerCase()}`;
          const qty = toNumber(item?.qty);
          const itemRev = toNumber(item?.subtotal) || qty * (toNumber(item?.sale_price) || toNumber(item?.regular_price));
          const prodRow = productMap.get(itemKey) || {
            key: itemKey,
            sku: sku || "-",
            name,
            variant,
            is_po: Boolean(item?.is_po || isPo),
            qty: 0,
            revenue: 0,
            ordersCount: 0
          };
          prodRow.qty += qty;
          prodRow.revenue += itemRev;
          if (!seenProductKeys.has(itemKey)) {
            prodRow.ordersCount += 1;
            seenProductKeys.add(itemKey);
          }
          productMap.set(itemKey, prodRow);
        }
      }
    }
    const totalOrders = ordersList.length;
    const countPending = statusAgg.get(0)?.count || 0;
    const countPaid = statusAgg.get(1)?.count || 0;
    const countShipped = statusAgg.get(2)?.count || 0;
    const countCanceled = (statusAgg.get(3)?.count || 0) + (statusAgg.get(5)?.count || 0);
    const countExpired = statusAgg.get(4)?.count || 0;
    const countVerification = statusAgg.get(999)?.count || 0;
    const aov = successfulOrders > 0 ? Math.round(revenue / successfulOrders) : 0;
    const avgItemsPerOrder = successfulOrders > 0 ? Number((itemsSold / successfulOrders).toFixed(1)) : 0;
    const conversionRate = totalOrders > 0 ? Number((successfulOrders / totalOrders * 100).toFixed(1)) : 0;
    const fulfillmentRate = successfulOrders > 0 ? Number((countShipped / successfulOrders * 100).toFixed(1)) : 0;
    const cancellationRate = totalOrders > 0 ? Number(((countCanceled + countExpired) / totalOrders * 100).toFixed(1)) : 0;
    const uniqueBuyers = buyerCounts.size;
    let repeatBuyers = 0;
    for (const count of buyerCounts.values()) {
      if (count > 1) repeatBuyers += 1;
    }
    const repeatRate = uniqueBuyers > 0 ? Number((repeatBuyers / uniqueBuyers * 100).toFixed(1)) : 0;
    const prevBasics = summarizePeriodBasics(prevOrdersList);
    const comparison = {
      previousRange: {
        start: prevStartISO,
        end: prevEndISO,
        label: `${prevStartDate.format("D MMM")} - ${prevEndDate.format("D MMM YYYY")}`
      },
      revenue: calcDelta(revenue, prevBasics.revenue),
      orders: calcDelta(totalOrders, prevBasics.totalOrders),
      successfulOrders: calcDelta(successfulOrders, prevBasics.successfulOrders),
      aov: calcDelta(aov, prevBasics.aov),
      itemsSold: calcDelta(itemsSold, prevBasics.itemsSold),
      conversionRate: calcDelta(conversionRate, prevBasics.conversionRate)
    };
    const statusBreakdown = STATUS_DEFINITIONS.map((def) => {
      const entry = statusAgg.get(def.code);
      return {
        code: def.code,
        key: def.key,
        label: def.label,
        tone: def.tone,
        count: entry?.count || 0,
        revenue: entry?.revenue || 0,
        share: totalOrders > 0 ? Number(((entry?.count || 0) / totalOrders * 100).toFixed(1)) : 0
      };
    });
    const topProducts = Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue || b.qty - a.qty).slice(0, 10).map((p) => ({
      ...p,
      share: revenue > 0 ? Number((p.revenue / revenue * 100).toFixed(1)) : 0
    }));
    const paymentBreakdown = Array.from(paymentMap.values()).sort((a, b) => b.revenue - a.revenue || b.orders - a.orders).slice(0, 8).map((row) => ({
      ...row,
      share: successfulOrders > 0 ? Number((row.orders / successfulOrders * 100).toFixed(1)) : 0
    }));
    const shippingBreakdown = Array.from(shippingMap.values()).sort((a, b) => b.orders - a.orders || b.revenue - a.revenue).slice(0, 8).map((row) => ({
      ...row,
      share: successfulOrders > 0 ? Number((row.orders / successfulOrders * 100).toFixed(1)) : 0
    }));
    const cityBreakdown = Array.from(cityMap.values()).sort((a, b) => b.revenue - a.revenue || b.orders - a.orders).slice(0, 8).map((row) => ({
      ...row,
      share: successfulOrders > 0 ? Number((row.orders / successfulOrders * 100).toFixed(1)) : 0
    }));
    const promoBreakdown = Array.from(promoMap.values()).sort((a, b) => b.uses - a.uses || b.totalDiscount - a.totalDiscount).slice(0, 8);
    const chart = {
      labels: buckets.map((b) => b.label),
      datasets: [
        {
          type: "line",
          label: "Revenue (Paid + Shipped)",
          borderColor: "rgb(73, 69, 255)",
          backgroundColor: "rgba(73, 69, 255, 0.12)",
          borderWidth: 2,
          fill: true,
          tension: 0.35,
          yAxisID: "y",
          data: buckets.map((b) => b.revenue)
        },
        {
          type: "bar",
          label: "Orders",
          backgroundColor: "rgb(255, 165, 0)",
          yAxisID: "y1",
          data: buckets.map((b) => b.orders)
        },
        {
          type: "bar",
          label: "Order Pending",
          yAxisID: "y1",
          backgroundColor: "rgb(217, 130, 47)",
          data: buckets.map((b) => b.pending)
        },
        {
          type: "bar",
          label: "Order Paid",
          yAxisID: "y1",
          backgroundColor: "rgb(50, 128, 72)",
          data: buckets.map((b) => b.paid)
        },
        {
          type: "bar",
          label: "Order Shipped",
          yAxisID: "y1",
          backgroundColor: "rgb(73, 69, 255)",
          data: buckets.map((b) => b.shipped)
        },
        {
          type: "bar",
          label: "Order Expired",
          backgroundColor: "rgb(208, 43, 32)",
          yAxisID: "y1",
          data: buckets.map((b) => b.expired)
        }
      ]
    };
    return {
      // Backwards-compatible fields
      sales: revenue,
      orders: totalOrders,
      orders_paid: countPaid,
      orders_shipped: countShipped,
      orders_pending: countPending,
      orders_expired: countExpired,
      orders_canceled: countCanceled,
      orders_verification: countVerification,
      chart,
      // Detailed analytics payload
      meta: {
        start: startISO,
        end: endISO,
        durationDays,
        granularity,
        orderType,
        syncedAt: (/* @__PURE__ */ new Date()).toISOString()
      },
      summary: {
        revenue,
        revenuePaidOnly,
        revenueShippedOnly,
        pendingRevenue,
        lostRevenue,
        verificationRevenue,
        productSales,
        shippingRevenue,
        insuranceAndFees,
        totalDiscount,
        totalOrders,
        successfulOrders,
        itemsSold,
        aov,
        avgItemsPerOrder,
        conversionRate,
        fulfillmentRate,
        cancellationRate,
        actionNeeded: {
          toShip: countPaid,
          toVerify: countVerification,
          pendingPayment: countPending,
          paidWithAwb,
          paidWithoutAwb,
          paidUnprinted,
          fulfilledCount
        },
        orderTypeSplit,
        customers: {
          uniqueBuyers,
          repeatBuyers,
          repeatRate,
          totalRegisteredUsers: customerMeta.totalRegisteredUsers,
          newUsersInPeriod: customerMeta.newUsersInPeriod
        }
      },
      comparison,
      series: buckets,
      statusBreakdown,
      topProducts,
      paymentBreakdown,
      shippingBreakdown,
      cityBreakdown,
      promoBreakdown,
      inventory
    };
  },
  async getRecentOrders({ limit = 15, status = "all", q = "", orderType = "all" } = {}) {
    const safeLimit = Math.min(50, Math.max(1, Number(limit) || 15));
    const conditions = [];
    if (status !== void 0 && status !== null && status !== "" && status !== "all") {
      if (status === "canceled_all") {
        conditions.push({ order_status: { $in: [3, 5] } });
      } else {
        const parsedStatus = Number(status);
        if (Number.isFinite(parsedStatus)) {
          conditions.push({ order_status: { $eq: parsedStatus } });
        }
      }
    }
    const typeFilter = buildOrderTypeFilter(orderType);
    if (typeFilter) conditions.push(typeFilter);
    const trimmedQuery = String(q || "").trim();
    if (trimmedQuery) {
      conditions.push({
        $or: [
          { order_id: { $containsi: trimmedQuery } },
          { name: { $containsi: trimmedQuery } },
          { email: { $containsi: trimmedQuery } },
          { airwaybill_no: { $containsi: trimmedQuery } }
        ]
      });
    }
    const filters = conditions.length === 0 ? void 0 : conditions.length === 1 ? conditions[0] : { $and: conditions };
    const entries = await strapi.documents("api::order.order").findMany({
      ...filters ? { filters } : {},
      sort: "createdAt:desc",
      limit: safeLimit,
      start: 0,
      fields: [
        "order_id",
        "order_status",
        "createdAt",
        "updatedAt",
        "is_po",
        "name",
        "email",
        "grand_total",
        "total",
        "discount",
        "promo_code",
        "payment_type",
        "payment_gateway",
        "bank",
        "shipping_service",
        "airwaybill_no",
        "city",
        "province",
        "printed_is"
      ],
      populate: {
        order_item: true
      }
    });
    return (entries || []).map((order) => {
      const items = Array.isArray(order.order_item) ? order.order_item : [];
      const totalQty = items.reduce((sum, item) => sum + toNumber(item?.qty), 0);
      const firstItem = items[0] || null;
      return {
        id: order.id,
        documentId: order.documentId,
        order_id: order.order_id,
        order_status: Number(order.order_status ?? 0),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        is_po: Boolean(order.is_po),
        name: order.name || "-",
        email: order.email || "",
        grand_total: toNumber(order.grand_total),
        total: toNumber(order.total),
        discount: toNumber(order.discount),
        promo_code: order.promo_code || "",
        payment_method: formatPaymentMethod(order),
        shipping_service: String(order.shipping_service || "").trim().toUpperCase() || "-",
        airwaybill_no: order.airwaybill_no || "",
        city: parseLocationLabel(order.city),
        province: parseLocationLabel(order.province),
        printed_is: Boolean(order.printed_is),
        item_count: items.length,
        total_qty: totalQty,
        first_item_name: firstItem?.name || firstItem?.sku || ""
      };
    });
  },
  async exportOrders({ start, end, status, orderType = "all", tzOffset = 0 } = {}) {
    const tzOffsetMin = Number.isFinite(Number(tzOffset)) ? Number(tzOffset) : 0;
    const startDate = parseBoundaryDate(start, "start", tzOffsetMin);
    const endDate = parseBoundaryDate(end, "end", tzOffsetMin);
    const orders = [];
    const conditions = [
      {
        createdAt: {
          $between: [
            toUtcISOFromShifted(startDate, tzOffsetMin),
            toUtcISOFromShifted(endDate, tzOffsetMin)
          ]
        }
      }
    ];
    if (status !== null && status !== void 0 && status !== "" && status !== "all") {
      const numStatus = Number(status);
      if (Number.isFinite(numStatus)) {
        conditions.push({ order_status: { $eq: numStatus } });
      }
    }
    const typeFilter = buildOrderTypeFilter(orderType);
    if (typeFilter) conditions.push(typeFilter);
    const filters = conditions.length === 1 ? conditions[0] : { $and: conditions };
    try {
      const entry_order = await strapi.documents("api::order.order").findMany({
        filters,
        sort: "createdAt:desc",
        populate: {
          order_item: true
        }
      });
      if (!entry_order || entry_order.length === 0) return [];
      for (const order of entry_order) {
        const items = Array.isArray(order.order_item) ? order.order_item : [];
        if (items.length > 0) {
          for (const orderItem of items) {
            orders.push({
              order_id: order.order_id,
              uuid: order.uuid,
              order_status: getStatus(order.order_status),
              is_po: order.is_po ? "Pre-Order" : "Ready Stock",
              name: order.name,
              email: order.email,
              address: order.address,
              mobile: order.mobile,
              country: order.country,
              province: parseLocationLabel(order.province),
              city: parseLocationLabel(order.city),
              district: parseLocationLabel(order.district),
              subdistrict: parseLocationLabel(order.subdistrict),
              postal_code: order.postal_code,
              user_id: order.user_id,
              payment_gateway: order.payment_gateway,
              airwaybill_no: order.airwaybill_no,
              bank: order.bank,
              shipping_id: order.shipping_id,
              shipping_service: order.shipping_service,
              shipping_total_weight: `${order.shipping_total_weight ?? 0} kg`,
              product_sku: orderItem.sku,
              product_name: orderItem.name,
              product_is_po: orderItem.is_po ? "Pre-Order" : "Ready Stock",
              product_variants: parseVariantLabel(orderItem.options),
              product_regular_price: orderItem.regular_price,
              product_sale_price: orderItem.sale_price,
              product_qty: orderItem.qty,
              product_subtotal: orderItem.subtotal,
              shipping_cost: order.shipping_cost,
              insurance_amount: order.insurance_amount,
              admin_fee: order.admin_fee ?? 0,
              promo_code: order.promo_code,
              discount: order.discount,
              created_at: order.createdAt ? dayjs__default.default(order.createdAt).format("YYYY-MM-DD HH:mm:ss") : "",
              paid_at: order.paid_at ? dayjs__default.default(order.paid_at).format("YYYY-MM-DD HH:mm:ss") : "",
              shipped_at: order.shipped_at ? dayjs__default.default(order.shipped_at).format("YYYY-MM-DD HH:mm:ss") : Number(order?.order_status) === 2 ? dayjs__default.default(order?.updatedAt).format("YYYY-MM-DD HH:mm:ss") : "",
              total: order.total,
              grand_total: order.grand_total,
              currency: order.currency || "IDR",
              currency_rate: order.currency_rate ?? 1,
              grand_total_usd: order.grand_total_usd ?? 0
            });
          }
        }
      }
    } catch (error) {
      strapi.log?.error?.(`[dashboard] exportOrders error: ${error.message}`);
    }
    return orders;
  }
});
const services = {
  service
};
const index = {
  bootstrap,
  destroy,
  register,
  config,
  controllers,
  contentTypes,
  middlewares,
  policies,
  routes,
  services
};
module.exports = index;

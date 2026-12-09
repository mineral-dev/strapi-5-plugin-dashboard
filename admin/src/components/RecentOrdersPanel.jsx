import {
  Box,
  Button,
  Flex,
  IconButton,
  Searchbar,
  Typography,
} from '@strapi/design-system';
import { ArrowRight, Eye, ShoppingCart } from '@strapi/icons';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  formatDateTime,
  formatIDR,
  formatNumber,
  formatRelativeTime,
  getOrderStatusMeta,
} from '../utils/format';
import {
  CopyableCode,
  EmptyStateBox,
  PanelCard,
  PanelHeader,
  PresetBtn,
  SkeletonBlock,
  StatusPill,
} from './DashboardPrimitives';

const TableWrap = styled.div`
  width: 100%;
  overflow-x: auto;
`;

const StyledTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 920px;

  th {
    text-align: left;
    padding: 11px 16px;
    font-size: 1.1rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: ${({ theme }) => theme.colors.neutral600};
    background: ${({ theme }) => theme.colors.neutral100};
    border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
    white-space: nowrap;
  }

  td {
    padding: 12px 16px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.neutral150};
    vertical-align: middle;
  }

  tbody tr {
    transition: background 0.14s ease;
    cursor: pointer;

    &:hover {
      background: ${({ theme }) => theme.colors.neutral100};
    }

    &:last-child td {
      border-bottom: none;
    }
  }
`;

const MiniBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 1.05rem;
  font-weight: 600;
  background: ${({ theme }) => theme.colors.neutral150};
  color: ${({ theme }) => theme.colors.neutral700};
  white-space: nowrap;
`;

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: '0', label: 'Pending' },
  { value: '1', label: 'Paid' },
  { value: '2', label: 'Shipped' },
  { value: 'canceled_all', label: 'Canceled' },
  { value: '4', label: 'Expired' },
];

export const RecentOrdersPanel = ({
  orders = [],
  loading = false,
  statusFilter = 'all',
  onStatusFilterChange,
  searchQuery = '',
  onSearchQueryChange,
}) => {
  const navigate = useNavigate();

  const openOrderDetail = (order) => {
    if (order?.documentId) {
      navigate(`/plugins/strapi-5-plugin-orders/${order.documentId}`);
    } else {
      navigate('/plugins/strapi-5-plugin-orders');
    }
  };

  return (
    <PanelCard>
      <PanelHeader justifyContent="space-between" alignItems="center">
        <Flex alignItems="center" gap={2}>
          <Box color="primary600">
            <ShoppingCart width={18} height={18} />
          </Box>
          <Box>
            <Typography variant="delta" fontWeight="bold">
              Recent Orders
            </Typography>
            <Box>
              <Typography variant="pi" textColor="neutral600">
                Latest transactions — click any row to inspect order details
              </Typography>
            </Box>
          </Box>
        </Flex>

        <Flex alignItems="center" gap={2} wrap="wrap">
          <Box style={{ width: 240 }}>
            <Searchbar
              name="recent-orders-search"
              size="S"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              onClear={() => onSearchQueryChange('')}
              clearLabel="Clear search"
              placeholder="Search order ID, name, AWB..."
            >
              Search recent orders
            </Searchbar>
          </Box>

          <Button
            variant="secondary"
            size="S"
            endIcon={<ArrowRight />}
            onClick={() => navigate('/plugins/strapi-5-plugin-orders')}
          >
            All Orders
          </Button>
        </Flex>
      </PanelHeader>

      {/* Status Quick Filter Pills */}
      <Box
        paddingLeft={5}
        paddingRight={5}
        paddingTop={3}
        paddingBottom={3}
        style={{ borderBottom: '1px solid rgba(142, 142, 169, 0.16)' }}
      >
        <Flex gap={2} wrap="wrap" alignItems="center" justifyContent="space-between">
          <Flex gap={2} wrap="wrap">
            {STATUS_FILTER_OPTIONS.map((opt) => (
              <PresetBtn
                key={opt.value}
                type="button"
                $active={statusFilter === opt.value}
                onClick={() => onStatusFilterChange(opt.value)}
              >
                {opt.label}
              </PresetBtn>
            ))}
          </Flex>
          <Typography variant="pi" textColor="neutral500">
            Showing {formatNumber(orders.length)} latest orders
          </Typography>
        </Flex>
      </Box>

      {loading ? (
        <Box padding={5}>
          <Flex direction="column" alignItems="stretch" gap={3}>
            {[1, 2, 3, 4, 5].map((i) => (
              <SkeletonBlock key={i} $height="44px" $radius="6px" />
            ))}
          </Flex>
        </Box>
      ) : orders.length === 0 ? (
        <EmptyStateBox>
          <Typography variant="delta" textColor="neutral600">
            No matching orders found
          </Typography>
          <Typography variant="pi" textColor="neutral500">
            Try clearing the search query or switching the status filter.
          </Typography>
        </EmptyStateBox>
      ) : (
        <TableWrap>
          <StyledTable>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Payment &amp; Shipping</th>
                <th style={{ textAlign: 'right' }}>Total</th>
                <th>Status</th>
                <th>Created</th>
                <th style={{ textAlign: 'center' }}>View</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order, idx) => {
                const statusMeta = getOrderStatusMeta(order.order_status);
                const extraItems = Math.max(0, (order.item_count || 0) - 1);

                return (
                  <tr key={order.documentId || order.order_id || idx} onClick={() => openOrderDetail(order)}>
                    <td>
                      <Flex alignItems="center" gap={2} wrap="wrap">
                        <CopyableCode value={order.order_id || '-'} title="Copy Order ID" />
                        {order.is_po && (
                          <StatusPill tone="warning" compact>
                            PO
                          </StatusPill>
                        )}
                      </Flex>
                    </td>

                    <td>
                      <Box style={{ maxWidth: 200 }}>
                        <Typography variant="omega" fontWeight="semiBold" textColor="neutral800" ellipsis>
                          {order.name || '-'}
                        </Typography>
                        <Box>
                          <Typography variant="pi" textColor="neutral600" ellipsis>
                            {order.email || order.city || '-'}
                          </Typography>
                        </Box>
                      </Box>
                    </td>

                    <td>
                      <Box style={{ maxWidth: 210 }}>
                        <Typography variant="pi" fontWeight="semiBold" textColor="neutral800" ellipsis>
                          {order.first_item_name || '-'}
                        </Typography>
                        <Box>
                          <Typography variant="pi" textColor="neutral600">
                            {formatNumber(order.total_qty || 0)} pcs
                            {extraItems > 0 ? ` (+${extraItems} more SKU)` : ''}
                          </Typography>
                        </Box>
                      </Box>
                    </td>

                    <td>
                      <Flex direction="column" alignItems="flex-start" gap={1}>
                        <Flex alignItems="center" gap={1} wrap="wrap">
                          <MiniBadge>{order.payment_method || 'Unspecified'}</MiniBadge>
                          {order.shipping_service && order.shipping_service !== '-' && (
                            <MiniBadge>{order.shipping_service}</MiniBadge>
                          )}
                        </Flex>
                        {order.airwaybill_no ? (
                          <Typography variant="pi" textColor="success700" style={{ fontSize: '1.1rem' }}>
                            AWB: {order.airwaybill_no}
                          </Typography>
                        ) : order.order_status === 1 ? (
                          <Typography variant="pi" textColor="warning700" style={{ fontSize: '1.1rem' }}>
                            Awaiting AWB
                          </Typography>
                        ) : null}
                      </Flex>
                    </td>

                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <Typography variant="omega" fontWeight="bold" textColor="neutral800">
                        {formatIDR(order.grand_total || 0)}
                      </Typography>
                      {order.promo_code && (
                        <Box>
                          <Typography variant="pi" textColor="warning700" style={{ fontSize: '1.05rem' }}>
                            Promo: {order.promo_code}
                          </Typography>
                        </Box>
                      )}
                    </td>

                    <td>
                      <StatusPill tone={statusMeta.tone} dot compact>
                        {statusMeta.label}
                      </StatusPill>
                    </td>

                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Typography variant="pi" fontWeight="semiBold" textColor="neutral800">
                        {formatDateTime(order.createdAt, 'DD MMM YYYY')}
                      </Typography>
                      <Box>
                        <Typography variant="pi" textColor="neutral500">
                          {formatDateTime(order.createdAt, 'HH:mm')} • {formatRelativeTime(order.createdAt)}
                        </Typography>
                      </Box>
                    </td>

                    <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                      <IconButton
                        label={`View order ${order.order_id}`}
                        variant="ghost"
                        onClick={() => openOrderDetail(order)}
                      >
                        <Eye />
                      </IconButton>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </StyledTable>
        </TableWrap>
      )}
    </PanelCard>
  );
};

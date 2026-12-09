import { Box, Flex, Typography } from '@strapi/design-system';
import styled from 'styled-components';
import {
  formatDateTime,
  formatIDR,
  formatRelativeTime,
  getOrderStatusMeta,
} from '../utils/format';
import { StatusPill } from './DashboardPrimitives';

const ItemCard = styled.div`
  width: 100%;
  padding: 12px 14px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.neutral0};
  border: 1px solid ${({ theme }) => theme.colors.neutral150};
  cursor: ${({ $clickable }) => ($clickable ? 'pointer' : 'default')};
  transition: border-color 0.15s ease, box-shadow 0.15s ease;

  &:hover {
    border-color: ${({ theme }) => theme.colors.primary500};
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  }
`;

export default function OrderItem({
  orderId,
  createdAt,
  status,
  is_po,
  customerName,
  grandTotal,
  onClick,
}) {
  const statusMeta = getOrderStatusMeta(status);

  return (
    <ItemCard $clickable={Boolean(onClick)} onClick={onClick}>
      <Flex justifyContent="space-between" alignItems="center" gap={2}>
        <Flex gap={2} alignItems="center" wrap="wrap">
          <Typography variant="omega" fontWeight="bold">
            {orderId}
          </Typography>
          {is_po && (
            <StatusPill tone="warning" compact>
              PO
            </StatusPill>
          )}
        </Flex>
        <StatusPill tone={statusMeta.tone} dot compact>
          {statusMeta.label}
        </StatusPill>
      </Flex>

      <Flex justifyContent="space-between" alignItems="center" marginTop={2} gap={2}>
        <Box>
          {customerName && (
            <Typography variant="pi" textColor="neutral700">
              {customerName} •{' '}
            </Typography>
          )}
          <Typography variant="pi" textColor="neutral500">
            {formatDateTime(createdAt, 'DD MMM YYYY, HH:mm')} ({formatRelativeTime(createdAt)})
          </Typography>
        </Box>
        {grandTotal !== undefined && grandTotal !== null && (
          <Typography variant="pi" fontWeight="bold" textColor="neutral800">
            {formatIDR(grandTotal)}
          </Typography>
        )}
      </Flex>
    </ItemCard>
  );
}

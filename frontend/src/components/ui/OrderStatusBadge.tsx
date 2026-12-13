import Badge from './Badge'
import type { OrderStatus } from '../../types'

const variants = {
  PAID: 'success',
  PENDING: 'warning',
  FAILED: 'danger',
  CANCELED: 'default',
} as const

export default function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <Badge variant={variants[status] ?? 'default'} className={className}>
      {status}
    </Badge>
  )
}

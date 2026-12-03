import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Button, SortableTh, Table, Td, Th, THead, Tr } from '@/components/ui';
import { formatDate, formatPhone, getInitials } from '@/utils/format';
import { CustomerStatusBadge } from './CustomerStatusBadge';
import type { Customer, CustomerSortField, SortOrder } from '../types';

interface CustomerTableProps {
  customers: Customer[];
  sortBy: CustomerSortField;
  sortOrder: SortOrder;
  onSort: (field: CustomerSortField) => void;
  onDelete: (customer: Customer) => void;
}

export function CustomerTable({ customers, sortBy, sortOrder, onSort, onDelete }: CustomerTableProps) {
  const sortProps = (field: CustomerSortField) => ({
    active: sortBy === field,
    direction: sortOrder,
    onSort: () => onSort(field),
  });

  return (
    <Table>
      <THead>
        <tr>
          <SortableTh label="Customer" {...sortProps('fullName')} />
          <Th>Phone</Th>
          <SortableTh label="City" {...sortProps('city')} />
          <SortableTh label="Status" {...sortProps('status')} />
          <SortableTh label="Created" {...sortProps('createdAt')} />
          <Th className="text-right">Actions</Th>
        </tr>
      </THead>
      <tbody>
        {customers.map((customer) => (
          <Tr key={customer.id}>
            <Td>
              <Link to={`/customers/${customer.id}`} className="flex items-center gap-3">
                <span className="bg-sage-light text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                  {getInitials(customer.fullName)}
                </span>
                <span className="min-w-0">
                  <span className="text-ink block truncate font-semibold">{customer.fullName}</span>
                  <span className="text-muted block truncate text-xs">{customer.email}</span>
                </span>
              </Link>
            </Td>
            <Td className="text-ink whitespace-nowrap">{formatPhone(customer.phone)}</Td>
            <Td className="text-ink">{customer.city}</Td>
            <Td>
              <CustomerStatusBadge status={customer.status} />
            </Td>
            <Td className="text-muted whitespace-nowrap">{formatDate(customer.createdAt)}</Td>
            <Td>
              <div className="flex justify-end gap-1">
                <Link to={`/customers/${customer.id}`} aria-label={`View ${customer.fullName}`}>
                  <Button variant="ghost" size="sm" tabIndex={-1}>
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to={`/customers/${customer.id}/edit`} aria-label={`Edit ${customer.fullName}`}>
                  <Button variant="ghost" size="sm" tabIndex={-1}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                </Link>
                <Button variant="ghost" size="sm" onClick={() => onDelete(customer)} aria-label={`Delete ${customer.fullName}`} className="text-danger hover:bg-danger-soft">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </Td>
          </Tr>
        ))}
      </tbody>
    </Table>
  );
}

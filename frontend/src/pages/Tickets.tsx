import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Plus, Ticket as TicketIcon, Trash2 } from 'lucide-react';
import { ticketsApi } from '../api/tickets';
import { customersApi } from '../api/customers';
import { Ticket, Customer, Priority, TicketStatus } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageLoader } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { TicketStatusBadge } from '../components/ui/StatusBadge';
import { PriorityBadge } from '../components/ui/Badge';
import { formatDate } from '../utils/format';

const emptyForm = {
  customerId: '',
  issue: '',
  description: '',
  priority: 'medium' as Priority,
};

export default function Tickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Ticket | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([ticketsApi.list(), customersApi.list()])
      .then(([t, c]) => {
        setTickets(t);
        setCustomers(c);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await ticketsApi.create(form);
      toast.success('Ticket created');
      setModalOpen(false);
      setForm(emptyForm);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not create ticket');
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (ticket: Ticket, status: TicketStatus) => {
    try {
      await ticketsApi.update(ticket.id, { status });
      toast.success(`Ticket marked as ${status.replace('_', ' ')}`);
      load();
    } catch {
      toast.error('Could not update status');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await ticketsApi.remove(deleteTarget.id);
      toast.success('Ticket deleted');
      setDeleteTarget(null);
      load();
    } catch {
      toast.error('Could not delete ticket');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title="Support Tickets"
        subtitle="Track and resolve customer issues"
        action={
          <Button icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
            Create Ticket
          </Button>
        }
      />

      <Card noPadding>
        {tickets.length === 0 ? (
          <EmptyState
            icon={<TicketIcon size={28} />}
            title="No tickets yet"
            description="Create a ticket when a customer reports an issue."
            action={
              <Button icon={<Plus size={16} />} onClick={() => setModalOpen(true)}>
                Create Ticket
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs text-[var(--text-muted)] uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium">Ticket ID</th>
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-5 py-3 font-medium">Issue</th>
                  <th className="px-5 py-3 font-medium hidden md:table-cell">Priority</th>
                  <th className="px-5 py-3 font-medium hidden lg:table-cell">Created</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((t, i) => (
                  <motion.tr
                    key={t.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <td className="px-5 py-3 font-mono text-xs text-violet font-semibold">
                      #{t.id.slice(0, 6).toUpperCase()}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-primary)] font-medium">
                      {t.customer?.name}
                    </td>
                    <td className="px-5 py-3 text-[var(--text-secondary)] max-w-[220px] truncate">
                      {t.issue}
                    </td>
                    <td className="px-5 py-3 hidden md:table-cell">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell text-[var(--text-muted)] text-xs">
                      {formatDate(t.createdAt)}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={t.status}
                        onChange={(e) => handleStatusChange(t, e.target.value as TicketStatus)}
                        className="text-xs bg-[var(--surface-2)] border border-[var(--border)] rounded-lg px-2 py-1.5 outline-none focus:border-violet/50 text-[var(--text-primary)]"
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setDeleteTarget(t)}
                        className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-danger transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Ticket" maxWidth="max-w-lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Customer"
            required
            value={form.customerId}
            onChange={(e) => setForm({ ...form, customerId: e.target.value })}
          >
            <option value="">Select customer</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.phone}
              </option>
            ))}
          </Select>
          <Input
            label="Issue"
            required
            placeholder="e.g. Delayed shipment"
            value={form.issue}
            onChange={(e) => setForm({ ...form, issue: e.target.value })}
          />
          <Textarea
            label="Description"
            rows={3}
            placeholder="Add more detail about the issue..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <Select
            label="Priority"
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
          >
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              Create Ticket
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Ticket"
        message={`Delete ticket #${deleteTarget?.id.slice(0, 6).toUpperCase()}? This cannot be undone.`}
        isLoading={deleting}
      />
    </div>
  );
}

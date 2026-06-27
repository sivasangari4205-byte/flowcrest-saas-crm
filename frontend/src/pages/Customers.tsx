import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { Plus, Search, Pencil, Trash2, Eye, Phone, Mail, Building2, MapPin } from 'lucide-react';
import { customersApi } from '../api/customers';
import { usersApi } from '../api/users';
import { Customer, CustomerStatus, Priority, User } from '../types';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PageLoader } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Avatar } from '../components/ui/Avatar';
import { CustomerStatusBadge } from '../components/ui/StatusBadge';
import { PriorityBadge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  address: '',
  notes: '',
  status: 'new' as CustomerStatus,
  priority: 'medium' as Priority,
  assignedToId: '',
};

export default function Customers() {
  const { user } = useAuth();
  const canEdit = user?.role === 'admin' || user?.role === 'sales';
  const isViewOnly = user?.role === 'support';

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([
      customersApi.list(),
      user?.role === 'admin' ? usersApi.list() : Promise.resolve([]),
    ])
      .then(([c, e]) => {
        setCustomers(c);
        setEmployees(e.filter((u) => u.role === 'sales'));
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const filtered = useMemo(
    () =>
      customers.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search) ||
          c.company?.toLowerCase().includes(search.toLowerCase()),
      ),
    [customers, search],
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (c: Customer) => {
    setEditing(c);
    setForm({
      name: c.name,
      email: c.email || '',
      phone: c.phone,
      company: c.company || '',
      address: c.address || '',
      notes: c.notes || '',
      status: c.status,
      priority: c.priority,
      assignedToId: c.assignedToId || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, assignedToId: form.assignedToId || undefined };
      if (editing) {
        await customersApi.update(editing.id, payload);
        toast.success('Customer updated');
      } else {
        await customersApi.create(payload);
        toast.success('Customer added');
      }
      setModalOpen(false);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await customersApi.remove(deleteTarget.id);
      toast.success('Customer deleted');
      setDeleteTarget(null);
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Could not delete customer');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title="Customers"
        subtitle={isViewOnly ? 'View customer records (read-only)' : 'Manage your customer database'}
        action={
          canEdit && (
            <Button icon={<Plus size={16} />} onClick={openCreate}>
              Add Customer
            </Button>
          )
        }
      />

      <Card noPadding>
        <div className="flex items-center gap-3 p-4 border-b border-[var(--border)]">
          <div className="relative flex-1 max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone, company..."
              className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-xl pl-9 pr-3 py-2 text-sm outline-none focus:border-violet/50 text-[var(--text-primary)]"
            />
          </div>
          <span className="text-xs text-[var(--text-muted)] ml-auto">{filtered.length} customers</span>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Building2 size={28} />}
            title="No customers found"
            description={search ? 'Try a different search term.' : 'Add your first customer to get started.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[var(--border)] text-left text-xs text-[var(--text-muted)] uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium hidden md:table-cell">Company</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium hidden lg:table-cell">Priority</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => (
                  <motion.tr
                    key={c.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-2)] transition-colors"
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={c.name} size={30} />
                        <span className="font-medium text-[var(--text-primary)]">{c.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3 font-mono text-[var(--text-secondary)]">{c.phone}</td>
                    <td className="px-5 py-3 hidden md:table-cell text-[var(--text-secondary)]">
                      {c.company || '—'}
                    </td>
                    <td className="px-5 py-3">
                      <CustomerStatusBadge status={c.status} />
                    </td>
                    <td className="px-5 py-3 hidden lg:table-cell">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => {
                            setViewing(c);
                            setDetailsOpen(true);
                          }}
                          className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-cyan-deep dark:hover:text-cyan transition-colors"
                          title="View Details"
                        >
                          <Eye size={15} />
                        </button>
                        {canEdit && (
                          <>
                            <button
                              onClick={() => openEdit(c)}
                              className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-violet transition-colors"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => setDeleteTarget(c)}
                              className="p-2 rounded-lg text-[var(--text-muted)] hover:bg-[var(--surface)] hover:text-danger transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Create / Edit modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Customer' : 'Add Customer'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Phone"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            <Input
              label="Company"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
          </div>
          <Input
            label="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div className="grid grid-cols-3 gap-4">
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as CustomerStatus })}
            >
              <option value="new">New</option>
              <option value="interested">Interested</option>
              <option value="not_interested">Not Interested</option>
              <option value="converted">Converted</option>
            </Select>
            <Select
              label="Priority"
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </Select>
            {user?.role === 'admin' && (
              <Select
                label="Assign To"
                value={form.assignedToId}
                onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </Select>
            )}
          </div>
          <Textarea
            label="Notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={saving}>
              {editing ? 'Save Changes' : 'Add Customer'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Details modal */}
      <Modal
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title="Customer Details"
        maxWidth="max-w-lg"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Avatar name={viewing.name} size={48} />
              <div>
                <p className="font-display font-semibold text-[var(--text-primary)]">{viewing.name}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  Added {formatDate(viewing.createdAt)}
                </p>
              </div>
              <div className="ml-auto flex gap-2">
                <CustomerStatusBadge status={viewing.status} />
                <PriorityBadge priority={viewing.priority} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Phone size={14} className="text-violet" /> {viewing.phone}
              </div>
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Mail size={14} className="text-violet" /> {viewing.email || '—'}
              </div>
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Building2 size={14} className="text-violet" /> {viewing.company || '—'}
              </div>
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <MapPin size={14} className="text-violet" /> {viewing.address || '—'}
              </div>
            </div>
            {viewing.notes && (
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wide mb-1.5">
                  Notes
                </p>
                <p className="text-sm text-[var(--text-secondary)] bg-[var(--surface-2)] rounded-xl p-3 leading-relaxed">
                  {viewing.notes}
                </p>
              </div>
            )}
            {viewing.assignedTo && (
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <span className="text-xs text-[var(--text-muted)]">Assigned to</span>
                <Avatar name={viewing.assignedTo.name} size={20} />
                {viewing.assignedTo.name}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Customer"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This will also remove related pipeline leads and tickets.`}
        isLoading={deleting}
      />
    </div>
  );
}

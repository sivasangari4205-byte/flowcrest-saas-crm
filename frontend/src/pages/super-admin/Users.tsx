import { useEffect, useState } from 'react';
import { Users, Search, ToggleLeft, ToggleRight, Shield } from 'lucide-react';
import { superAdminApi, PlatformUser } from '../../api/superAdmin';
import toast from 'react-hot-toast';
import { formatDate } from '../../utils/format';

const ROLE_COLOR: Record<string, string> = {
  super_admin: 'bg-red-500/15 text-red-400',
  admin: 'bg-violet-500/15 text-violet-400',
  owner: 'bg-orange-500/15 text-orange-400',
  sales: 'bg-cyan-500/15 text-cyan-400',
  support: 'bg-green-500/15 text-green-400',
};

export default function SuperAdminUsers() {
  const [users, setUsers] = useState<PlatformUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  useEffect(() => {
    superAdminApi.getUsers().then(setUsers).finally(() => setLoading(false));
  }, []);

  const handleToggle = async (id: string) => {
    const updated = await superAdminApi.toggleUserStatus(id);
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive: updated.isActive } : u));
    toast.success(updated.isActive ? 'User activated' : 'User deactivated');
  };

  const filtered = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">All Platform Users</h1>
        <p className="text-gray-400 text-sm">{users.length} total users across all organizations</p>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm placeholder-gray-500 outline-none focus:border-red-500/50" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}
          className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-red-500/50">
          <option value="all">All Roles</option>
          <option value="super_admin">Super Admin</option>
          <option value="admin">Admin</option>
          <option value="owner">Owner</option>
          <option value="sales">Sales</option>
          <option value="support">Support</option>
        </select>
      </div>

      <div className="rounded-2xl border border-white/5 bg-white/[0.02] overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/5">
              {['User', 'Role', 'Org ID', 'Joined', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-3 first:pl-5 last:pr-5">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="text-center py-12 text-gray-500">No users found</td></tr>
            ) : filtered.map(user => (
              <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                <td className="px-4 py-3 pl-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-violet-500/15 flex items-center justify-center text-xs font-bold text-violet-400 shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${ROLE_COLOR[user.role] || 'bg-white/5 text-gray-400'}`}>
                    {user.role.replace('_', ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-mono text-gray-500">{user.organizationId?.slice(0, 8) || '—'}...</span>
                </td>
                <td className="px-4 py-3 text-xs text-gray-500">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${user.isActive ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 pr-5">
                  <button
                    onClick={() => handleToggle(user.id)}
                    disabled={user.role === 'super_admin'}
                    title={user.role === 'super_admin' ? 'Cannot deactivate super admin' : user.isActive ? 'Deactivate' : 'Activate'}
                    className={`p-1.5 rounded-lg transition-colors ${user.role === 'super_admin' ? 'opacity-30 cursor-not-allowed' : user.isActive ? 'text-red-400 hover:bg-red-500/10' : 'text-green-400 hover:bg-green-500/10'}`}
                  >
                    {user.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

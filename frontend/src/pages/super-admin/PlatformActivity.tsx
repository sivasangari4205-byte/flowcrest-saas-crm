import { Activity, Building2, Users, CreditCard, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { superAdminApi } from '../../api/superAdmin';
import { formatDate } from '../../utils/format';

export default function PlatformActivity() {
  const [orgs, setOrgs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    superAdminApi.getOrganizations().then(o => setOrgs(o.slice(0, 20))).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-white">Platform Activity</h1>
        <p className="text-gray-400 text-sm">Recent organization registrations and activity</p>
      </div>

      <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Building2 size={15} className="text-red-400" /> Recently Joined Organizations
        </h3>
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="w-6 h-6 border-2 border-red-400 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {orgs.map(org => (
              <div key={org.id} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center text-sm font-bold text-white shrink-0">
                  {org.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{org.name}</p>
                  <p className="text-xs text-gray-500">{org.subdomain}.flowcrest.com · {org.userCount} users</p>
                </div>
                <div className="text-right shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${org.subscription?.status === 'active' ? 'bg-green-500/15 text-green-400' : 'bg-yellow-500/15 text-yellow-400'}`}>
                    {org.subscription?.plan || 'trialing'}
                  </span>
                  <p className="text-xs text-gray-500 mt-1">{formatDate(org.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

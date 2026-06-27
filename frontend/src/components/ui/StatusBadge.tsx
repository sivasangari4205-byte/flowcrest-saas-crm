import { Badge } from './Badge';
import { STATUS_LABELS, TICKET_STATUS_LABELS, STAGE_LABELS } from '../../utils/format';

export function CustomerStatusBadge({ status }: { status: string }) {
  const map: Record<string, any> = {
    new: 'cyan',
    interested: 'violet',
    not_interested: 'neutral',
    converted: 'success',
  };
  return <Badge tone={map[status] || 'neutral'}>{STATUS_LABELS[status] || status}</Badge>;
}

export function TicketStatusBadge({ status }: { status: string }) {
  const map: Record<string, any> = {
    open: 'danger',
    in_progress: 'warning',
    resolved: 'cyan',
    closed: 'success',
  };
  return <Badge tone={map[status] || 'neutral'}>{TICKET_STATUS_LABELS[status] || status}</Badge>;
}

export function StageBadge({ stage }: { stage: string }) {
  const map: Record<string, any> = {
    new_lead: 'cyan',
    contacted: 'violet',
    proposal_sent: 'pink',
    negotiation: 'warning',
    won: 'success',
    lost: 'danger',
  };
  return <Badge tone={map[stage] || 'neutral'}>{STAGE_LABELS[stage] || stage}</Badge>;
}

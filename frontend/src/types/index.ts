export type Role = 'super_admin' | 'admin' | 'owner' | 'sales' | 'support';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
  profilePicture?: string;
  isActive?: boolean;
  organizationId?: string;
  createdAt?: string;
}

export type CustomerStatus = 'new' | 'interested' | 'not_interested' | 'converted';
export type Priority = 'high' | 'medium' | 'low';

export interface Customer {
  id: string;
  name: string;
  email?: string;
  phone: string;
  company?: string;
  address?: string;
  notes?: string;
  status: CustomerStatus;
  priority: Priority;
  assignedToId?: string;
  assignedTo?: User;
  createdAt: string;
}

export type LeadStage = 'new_lead' | 'contacted' | 'proposal_sent' | 'negotiation' | 'won' | 'lost';

export interface LeadNote {
  id: string;
  content: string;
  authorName?: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  title: string;
  customerId: string;
  customer?: Customer;
  stage: LeadStage;
  priority: Priority;
  value: number;
  assignedToId?: string;
  assignedTo?: User;
  position: number;
  notesList?: LeadNote[];
  createdAt: string;
  updatedAt: string;
}

export type TicketStatus = 'open' | 'in_progress' | 'closed';
export type TicketPriority = 'high' | 'medium' | 'low';

export interface Ticket {
  id: string;
  customerId: string;
  customer?: Customer;
  issue: string;
  description?: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedToId?: string;
  assignedTo?: User;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  actorName: string;
  createdAt: string;
}

export interface DashboardOverview {
  cards: {
    totalCustomers: number;
    totalLeads: number;
    dealsWon: number;
    revenue: number;
    openTickets: number;
  };
  leadStatusChart: Record<string, number>;
  monthlyRevenueChart: { month: string; revenue: number }[];
  recentActivities: Activity[];
}

export interface ReportSummary {
  totalCustomers: number;
  totalLeads: number;
  dealsWon: number;
  dealLost: number;
  dealsLost: number;
  totalRevenue: number;
  openTickets: number;
  closedTickets: number;
  ticketsClosed: number;
  conversionRate: number;
  monthlyRevenue: { month: string; revenue: number }[];
}

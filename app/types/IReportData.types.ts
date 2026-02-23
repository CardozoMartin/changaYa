export type ReportCategory =
  | 'no_show'
  | 'unprofessional'
  | 'unsafe_work'
  | 'harassment'
  | 'fraud'
  | 'poor_quality'
  | 'payment_issue'
  | 'other';

export type ReportStatus = 'pending' | 'reviewing' | 'resolved' | 'dismissed';

export interface ICreateReportDTO {
  reporterId?: string; // Opcional porque se puede obtener del token
  reportedUserId: string;
  workId?: string;
  category: ReportCategory;
  reason: string;
  evidence?: string[];
}

export interface IReport {
  _id: string;
  reporterId: string;
  reportedUserId: string;
  workId?: string;
  category: ReportCategory;
  reason: string;
  evidence?: string[];
  status: ReportStatus;
  adminNotes?: string;
  notificationSentAt?: Date;
  scheduledNotificationDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICanReportResponse {
  canReport: boolean;
  reason?: string;
  hasWorkInteraction?: boolean;
  recentReportCount?: number;
}

export interface IReportStatsResponse {
  totalReports: number;
  reportsByStatus: {
    pending: number;
    reviewing: number;
    resolved: number;
    dismissed: number;
  };
  recentReports: number;
}

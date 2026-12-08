export type RequestStatus = 'PENDING' | 'UNDER_REVIEW' | 'APPROVED' | 'CANCELLED';

export interface DocumentItem {
  id: string;
  requestId: string;
  originalName: string;
  mimeType: string;
  size: number;
  storageProvider: string;
  createdAt: string;
}

export interface AdminRequest {
  id: string;
  protocolCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  description: string;
  status: RequestStatus;
  allowedNextStatuses: RequestStatus[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateRequestResponse {
  request: AdminRequest;
  lookupToken: string;
  documents: DocumentItem[];
}

export interface PublicStatusResponse {
  id: string;
  protocolCode: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedRequestsResponse {
  items: AdminRequest[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminRequestDetailResponse {
  request: AdminRequest;
  documents: DocumentItem[];
}

export interface LoginResponse {
  token: string;
  expiresIn: string;
  admin: {
    email: string;
    role: 'ADMIN';
  };
}

export interface AdminMeResponse {
  admin: {
    email: string;
    role: 'ADMIN';
  };
}

export interface SignedUrlResponse {
  url: string;
  expiresInSeconds: number;
  originalName: string;
  mimeType: string;
}

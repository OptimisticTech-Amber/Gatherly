
export interface Organization {
  id: string;
  name: string;
  email: string;
  phone: string;
  logo?: string | null;
  description?: string | null;
  createdAt?: string;
}

export interface UpdateOrganizationInput {
  name: string;
  email: string;
  phone: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    organization: Organization;
  };
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface TicketCategory {
  id: string;
  eventId: string;
  name: string;
  description: string | null;
  quantity: number;
  soldCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTicketInput {
  name: string;
  description?: string;
  quantity: number;
}

export interface UpdateTicketInput {
  name?: string;
  description?: string | null;
  quantity?: number;
  isActive?: boolean;
}


export type SectionType =
  | "HERO"
  | "ABOUT"
  | "SCHEDULE"
  | "SPEAKERS"
  | "SPONSORS"
  | "VENUE"
  | "FAQS"
  | "CONTACT";

export type LandingPageSection = {
  id: string;
  landingPageId: string;
  type: SectionType;
  title: string | null;
  content: Record<string, unknown>;
  position: number;
  isVisible: boolean;
};

export type LandingPage = {
  id: string;
  eventId: string;
  template: "modern" | "minimal" | "conference";
  primaryColor: string;
  backgroundColor: string;
  fontFamily: "Inter" | "Roboto" | "Poppins" | "Montserrat" | "Open Sans";
  sections: LandingPageSection[];
};

export type UpdateLandingPageInput = {
  template?: LandingPage["template"];
  primaryColor?: string;
  backgroundColor?: string;
  fontFamily?: LandingPage["fontFamily"];
};

export type CreateSectionInput = {
  type: SectionType;
  title?: string;
  content: Record<string, unknown>;
  position: number;
};

export type UpdateSectionInput = {
  title?: string | null;
  content?: Record<string, unknown>;
  isVisible?: boolean;
};

// Public Event Types

export type PublicEventSection = {
  id: string;
  type: string;
  title: string | null;
  content: Record<string, unknown>;
  position: number;
  isVisible: boolean;
};

export type PublicRegistrationField = {
  id: string;
  label: string;
  name: string;
  type:
    | "TEXT"
    | "TEXTAREA"
    | "EMAIL"
    | "PHONE"
    | "NUMBER"
    | "DROPDOWN"
    | "RADIO"
    | "CHECKBOX"
    | "DATE";
  required: boolean;
  options: string[] | null;
  position: number;
};

export type PublicTicket = {
  id: string;
  name: string;
  description: string | null;
  quantity: number;
  soldCount: number;
  availableQuantity: number;
  isActive: boolean;
};

// Public Event Types
export type PublicEvent = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category: string | null;
  banner: string | null;
  logo: string | null;
  startAt: string;
  endAt: string;
  mode: "ONLINE" | "OFFLINE" | "HYBRID";
  venue: string | null;
  organizerName: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  registrationAvailable: boolean;
  registrationNotStarted: boolean;
  registrationEnded: boolean;
  eventAtCapacity: boolean;
  remainingCapacity: number | null;
  landingPage: {
    template: string;
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
    sections: PublicEventSection[];
  } | null;
  tickets: PublicTicket[];
  fields: PublicRegistrationField[];
};

// Registration Types
export type RegisterForEventInput = {
  ticketCategoryId: string;
  participantName: string;
  email: string;
  phone?: string;
  answers: Record<string, unknown>;
};


export type RegistrationStatus = "CONFIRMED" | "CANCELLED";

export interface RegistrationAnswer {
  id: string;
  fieldId: string;
  value: unknown;
  field: {
    label: string;
    name: string;
    type: string;
  };
}

// Participant Registration Types
export interface ParticipantRegistration {
  id: string;
  registrationId: string;
  eventId: string;
  ticketCategoryId: string;
  participantName: string;
  email: string;
  phone: string | null;
  status: RegistrationStatus;
  createdAt: string;
  cancelledAt: string | null;

  ticketCategory: {
    id: string;
    name: string;
  };

  answers?: RegistrationAnswer[];
}

export interface RegistrationListResponse {
  registrations: ParticipantRegistration[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface RegistrationFilters {
  search?: string;
  status?: RegistrationStatus | "ALL";
  ticketCategoryId?: string;
  page?: number;
  limit?: number;
}


// Dashboard Types
export interface DashboardStats {
  totalEvents: number;
  publishedEvents: number;
  draftEvents: number;
  confirmedRegistrations: number;
  cancelledRegistrations: number;
}

export interface DashboardEvent {
  id: string;
  name: string;
  slug: string;
  category: string | null;
  startAt: string;
  endAt: string;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  registrationsCount: number;
  maxRegistrations: number | null;
}

export interface DashboardRegistration {
  id: string;
  registrationId: string;
  participantName: string;
  email: string;
  status: "CONFIRMED" | "CANCELLED";
  createdAt: string;
  event: {
    id: string;
    name: string;
    slug: string;
  };
  ticketCategory: {
    name: string;
  };
}

export interface DashboardOverview {
  stats: DashboardStats;
  upcomingEvents: DashboardEvent[];
  pastEvents: DashboardEvent[];
  recentRegistrations: DashboardRegistration[];
}


// File Upload Types
export type UploadPurpose =
  | "ORGANIZATION_LOGO"
  | "EVENT_BANNER"
  | "EVENT_LOGO"
  | "LANDING_PAGE";

export interface UploadResponse {
  url: string;
  publicId: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
}

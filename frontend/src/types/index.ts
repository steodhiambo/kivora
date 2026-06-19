export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
  role: 'super_admin' | 'owner' | 'caretaker' | 'tenant';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Property {
  id: string;
  name: string;
  location: string | null;
  description: string | null;
  owner_id: string;
  total_units: number;
  created_at: string;
  updated_at: string;
}

export interface PropertyList {
  id: string;
  name: string;
  location: string | null;
  total_units: number;
  owner_name: string | null;
  created_at: string;
}

export interface Unit {
  id: string;
  property_id: string;
  unit_number: string;
  unit_type: string;
  monthly_rent: number;
  status: 'occupied' | 'vacant' | 'reserved';
  created_at: string;
  updated_at: string;
}

export interface UnitList {
  id: string;
  unit_number: string;
  unit_type: string;
  monthly_rent: number;
  status: string;
  property_name: string | null;
  tenant_name: string | null;
}

export interface Tenant {
  id: string;
  unit_id: string;
  user_id: string | null;
  full_name: string;
  phone: string;
  national_id: string | null;
  email: string | null;
  move_in_date: string;
  monthly_rent: number;
  current_balance: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TenantList {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  unit_number: string | null;
  property_name: string | null;
  monthly_rent: number;
  current_balance: number;
  is_active: boolean;
}

export interface TenantProfile extends Tenant {
  unit_number: string | null;
  property_name: string | null;
  property_id: string | null;
}

export interface TenantCreateResponse extends Tenant {
  login_email: string | null;
  login_password: string | null;
}

export interface TenantDashboardSummary {
  full_name: string;
  email: string | null;
  phone: string;
  unit_number: string | null;
  property_name: string | null;
  monthly_rent: number;
  current_balance: number;
  move_in_date: string;
  recent_bills: Bill[];
  recent_payments: Payment[];
  maintenance_requests: MaintenanceRequest[];
}

export interface Bill {
  id: string;
  bill_number: string;
  tenant_id: string;
  unit_id: string;
  property_id: string;
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  rent_amount: number;
  garbage_fee: number;
  security_fee: number;
  service_charge: number;
  parking_fee: number;
  total_amount: number;
  paid_amount: number;
  balance: number;
  status: 'paid' | 'unpaid' | 'partially_paid' | 'overdue';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BillList {
  id: string;
  bill_number: string;
  tenant_name: string | null;
  unit_number: string | null;
  property_name: string | null;
  billing_period_start: string;
  billing_period_end: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  balance: number;
  status: string;
}

export interface Payment {
  id: string;
  payment_number: string;
  tenant_id: string;
  bill_id: string | null;
  amount: number;
  payment_method: string;
  transaction_code: string | null;
  reference: string | null;
  receipt_number: string;
  notes: string | null;
  paid_by: string | null;
  payment_date: string;
  created_at: string;
}

export interface PaymentList {
  id: string;
  payment_number: string;
  tenant_name: string | null;
  unit_number: string | null;
  amount: number;
  payment_method: string;
  transaction_code: string | null;
  receipt_number: string;
  payment_date: string;
  paid_by_name: string | null;
}

export interface MaintenanceRequest {
  id: string;
  request_number: string;
  tenant_id: string;
  unit_id: string;
  property_id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'emergency';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assigned_to: string | null;
  images: string | null;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
}

export interface MaintenanceList {
  id: string;
  request_number: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  tenant_name: string | null;
  unit_number: string | null;
  property_name: string | null;
  created_at: string;
}

export interface DashboardStats {
  monthly_revenue: number;
  expected_revenue: number;
  collected_revenue: number;
  outstanding_balance: number;
  occupied_units: number;
  vacant_units: number;
  total_units: number;
  collection_rate: number;
  maintenance_requests: number;
  overdue_tenants: number;
}

export interface RevenueChartData {
  month: string;
  expected: number;
  collected: number;
}

export interface RecentTransaction {
  id: string;
  tenant_name: string;
  unit_number: string;
  amount: number;
  payment_method: string;
  payment_date: string;
  receipt_number: string;
}

export interface SystemSettings {
  id: string;
  company_name: string;
  company_email: string;
  company_phone: string;
  company_address: string | null;
  default_garbage_fee: number;
  default_security_fee: number;
  default_service_charge: number;
  default_parking_fee: number;
  billing_due_day: number;
  late_fee_percent: number;
  auto_generate_bills: boolean;
  enable_notifications: boolean;
  enable_tenant_portal: boolean;
  created_at: string;
  updated_at: string;
}

export interface MpesaPaymentInitiate {
  bill_id: string;
  phone: string;
  amount: number;
}

export interface MpesaPaymentResponse {
  checkout_request_id: string;
  merchant_request_id: string;
  response_description: string;
}

export interface MpesaStatusResponse {
  id: string;
  checkout_request_id: string;
  status: string;
  amount: number;
  phone: string;
  mpesa_receipt_number: string | null;
  result_desc: string | null;
}

export interface MpesaHistoryItem {
  id: string;
  checkout_request_id: string;
  phone: string;
  amount: number;
  account_reference: string;
  mpesa_receipt_number: string | null;
  status: string;
  created_at: string;
}

export interface VacantUnit {
  id: string;
  unit_number: string;
  unit_type: string;
  monthly_rent: number;
  package_id: string | null;
  package_name: string | null;
  garbage_fee: number;
  security_fee: number;
  service_charge: number;
  parking_fee: number;
  description: string | null;
}

export interface PropertyVacant {
  id: string;
  name: string;
  location: string | null;
  units: VacantUnit[];
}

export interface RegistrationApplyRequest {
  full_name: string;
  phone: string;
  email?: string;
  national_id: string;
  unit_id: string;
  property_id: string;
  voucher_code?: string;
}

export interface RegistrationApplyResponse {
  checkout_request_id: string;
  merchant_request_id: string;
  amount: number;
  message: string;
}

export interface RegistrationApplyResponse {
  checkout_request_id: string;
  merchant_request_id: string;
  amount: number;
  message: string;
}

export interface RegistrationConfirmResponse {
  status: string;
  login_email: string;
  login_password: string;
  tenant_name: string;
  unit_number: string;
  bill_number: string;
  property_name: string;
  message: string;
}

export interface RentPackage {
  id: string;
  property_id: string;
  name: string;
  description: string | null;
  monthly_rent: number;
  garbage_fee: number;
  security_fee: number;
  service_charge: number;
  parking_fee: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RentPackageCreate {
  name: string;
  description?: string;
  monthly_rent?: number;
  garbage_fee?: number;
  security_fee?: number;
  service_charge?: number;
  parking_fee?: number;
  is_active?: boolean;
}

export interface Voucher {
  id: string;
  property_id: string;
  code: string;
  type: string;
  discount_percent: number | null;
  discount_amount: number | null;
  max_uses: number;
  use_count: number;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface VoucherCreate {
  code: string;
  type?: string;
  discount_percent?: number;
  discount_amount?: number;
  max_uses?: number;
  expires_at?: string | null;
}

export interface TenantDocument {
  id: string;
  tenant_id: string;
  document_type: string;
  title: string;
  file_url: string;
  uploaded_at: string;
}

export interface AutoPaySettings {
  auto_pay_enabled: boolean;
  auto_pay_phone: string | null;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link: string | null;
  created_at: string;
}

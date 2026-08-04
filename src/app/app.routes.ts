import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { Shell } from './layout/shell/shell';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

import { DataHallList } from './features/infrastructure/data-halls/data-hall-list/data-hall-list';
import { DataHallForm } from './features/infrastructure/data-halls/data-hall-form/data-hall-form';
import { RackList } from './features/infrastructure/racks/rack-list/rack-list';
import { RackForm } from './features/infrastructure/racks/rack-form/rack-form';
import { AssetList } from './features/infrastructure/assets/asset-list/asset-list';
import { AssetForm } from './features/infrastructure/assets/asset-form/asset-form';

import { CustomerList } from './features/colocation/customers/customer-list/customer-list';
import { CustomerForm } from './features/colocation/customers/customer-form/customer-form';
import { ContractList } from './features/colocation/contracts/contract-list/contract-list';
import { ContractForm } from './features/colocation/contracts/contract-form/contract-form';

import { WorkOrderList } from './features/workorders/work-order-list/work-order-list';
import { WorkOrderForm } from './features/workorders/work-order-form/work-order-form';
import { WorkOrderNotes } from './features/workorders/work-order-notes/work-order-notes';

import { CapacityDashboard } from './features/capacity/capacity-dashboard/capacity-dashboard';
import { CapacityReservations } from './features/capacity/capacity-reservations/capacity-reservations';

import { CarrierList } from './features/connectivity/carrier-presence/carrier-list/carrier-list';
import { CarrierForm } from './features/connectivity/carrier-presence/carrier-form/carrier-form';
import { CrossConnectList } from './features/connectivity/cross-connects/cross-connect-list/cross-connect-list';
import { CrossConnectForm } from './features/connectivity/cross-connects/cross-connect-form/cross-connect-form';

import { ReadingList } from './features/environmental/readings/reading-list/reading-list';
import { ReadingForm } from './features/environmental/readings/reading-form/reading-form';
import { IncidentList } from './features/environmental/incidents/incident-list/incident-list';

import { UserList } from './features/users/user-list/user-list';
import { UserForm } from './features/users/user-form/user-form';

import { AuditLogList } from './features/audit/audit-log-list/audit-log-list';
import { NotificationList } from './features/notifications/notification-list/notification-list';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: 'notifications', component: NotificationList },

      // INFRASTRUCTURE — read: COLO_CUSTOMER, DCOPS_ENGINEER, ADMIN; write varies by sub-resource
      { path: 'infrastructure', redirectTo: 'infrastructure/data-halls', pathMatch: 'full' },
      { path: 'infrastructure/data-halls', component: DataHallList, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'infrastructure/data-halls/new', component: DataHallForm, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'infrastructure/data-halls/:id/edit', component: DataHallForm, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'infrastructure/racks', component: RackList, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'infrastructure/racks/new', component: RackForm, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'infrastructure/racks/:id/edit', component: RackForm, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'infrastructure/assets', component: AssetList, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'infrastructure/assets/new', component: AssetForm, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'infrastructure/assets/:id/edit', component: AssetForm, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },

      // COLOCATION — SALES_MANAGER, ADMIN only
      { path: 'colocation', redirectTo: 'colocation/customers', pathMatch: 'full' },
      { path: 'colocation/customers', component: CustomerList, canActivate: [roleGuard(['SALES_MANAGER', 'ADMIN'])] },
      { path: 'colocation/customers/new', component: CustomerForm, canActivate: [roleGuard(['SALES_MANAGER', 'ADMIN'])] },
      { path: 'colocation/customers/:id/edit', component: CustomerForm, canActivate: [roleGuard(['SALES_MANAGER', 'ADMIN'])] },
      { path: 'colocation/contracts', component: ContractList, canActivate: [roleGuard(['SALES_MANAGER', 'ADMIN'])] },
      { path: 'colocation/contracts/new', component: ContractForm, canActivate: [roleGuard(['SALES_MANAGER', 'ADMIN'])] },
      { path: 'colocation/contracts/:id/edit', component: ContractForm, canActivate: [roleGuard(['SALES_MANAGER', 'ADMIN'])] },

      // WORK ORDERS — COLO_CUSTOMER, DCOPS_ENGINEER, ADMIN
      { path: 'work-orders', component: WorkOrderList, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'work-orders/new', component: WorkOrderForm, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'work-orders/:id/edit', component: WorkOrderForm, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'work-orders/:id/notes', component: WorkOrderNotes, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },

      // CAPACITY — DCOPS_ENGINEER, ADMIN
      { path: 'capacity', component: CapacityDashboard, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'capacity/reservations', component: CapacityReservations, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },

      // CONNECTIVITY — default now points to Cross-Connects (accessible to all 3 relevant roles)
      { path: 'connectivity', redirectTo: 'connectivity/cross-connects', pathMatch: 'full' },
      { path: 'connectivity/carriers', component: CarrierList, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'connectivity/carriers/new', component: CarrierForm, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'connectivity/carriers/:id/edit', component: CarrierForm, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'connectivity/cross-connects', component: CrossConnectList, canActivate: [roleGuard(['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'connectivity/cross-connects/new', component: CrossConnectForm, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'connectivity/cross-connects/:id/edit', component: CrossConnectForm, canActivate: [roleGuard(['DCOPS_ENGINEER', 'ADMIN'])] },

      // ENVIRONMENTAL — FACILITIES_ENGINEER, DCOPS_ENGINEER, ADMIN
      { path: 'environmental', redirectTo: 'environmental/readings', pathMatch: 'full' },
      { path: 'environmental/readings', component: ReadingList, canActivate: [roleGuard(['FACILITIES_ENGINEER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'environmental/readings/new', component: ReadingForm, canActivate: [roleGuard(['FACILITIES_ENGINEER', 'DCOPS_ENGINEER', 'ADMIN'])] },
      { path: 'environmental/incidents', component: IncidentList, canActivate: [roleGuard(['FACILITIES_ENGINEER', 'DCOPS_ENGINEER', 'ADMIN'])] },

      // USERS — ADMIN only
      { path: 'users', component: UserList, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'users/new', component: UserForm, canActivate: [roleGuard(['ADMIN'])] },
      { path: 'users/:id/edit', component: UserForm, canActivate: [roleGuard(['ADMIN'])] },

      // AUDIT LOGS — COMPLIANCE_OFFICER, ADMIN
      { path: 'audit-logs', component: AuditLogList, canActivate: [roleGuard(['COMPLIANCE_OFFICER', 'ADMIN'])] },

      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  }
];
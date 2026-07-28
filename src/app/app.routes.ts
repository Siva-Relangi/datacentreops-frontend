import { Routes } from '@angular/router';
import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { Shell } from './layout/shell/shell';
import { authGuard } from './core/guards/auth.guard';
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
import { NotificationList } from './features/notifications/notification-list/notification-list';
import { UserList } from './features/users/user-list/user-list';
import { UserForm } from './features/users/user-form/user-form';
import { AuditLogList } from './features/audit/audit-log-list/audit-log-list';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'register', component: Register },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: Dashboard },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'infrastructure', redirectTo: 'infrastructure/data-halls', pathMatch: 'full' },
      { path: 'infrastructure/data-halls', component: DataHallList },
      { path: 'infrastructure/data-halls/new', component: DataHallForm },
      { path: 'infrastructure/data-halls/:id/edit', component: DataHallForm },
      { path: 'infrastructure/racks', component: RackList },
      { path: 'infrastructure/racks/new', component: RackForm },
      { path: 'infrastructure/racks/:id/edit', component: RackForm }, 
      { path: 'infrastructure/assets', component: AssetList },
      { path: 'infrastructure/assets/new', component: AssetForm },
      { path: 'infrastructure/assets/:id/edit', component: AssetForm },
      { path: 'colocation', redirectTo: 'colocation/customers', pathMatch: 'full' },
      { path: 'colocation/customers', component: CustomerList },
      { path: 'colocation/customers/new', component: CustomerForm },
      { path: 'colocation/customers/:id/edit', component: CustomerForm },
      { path: 'colocation/contracts', component: ContractList },
      { path: 'colocation/contracts/new', component: ContractForm },
      { path: 'colocation/contracts/:id/edit', component: ContractForm },
      { path: 'work-orders', component: WorkOrderList },
      { path: 'work-orders/new', component: WorkOrderForm },
      { path: 'work-orders/:id/edit', component: WorkOrderForm },
      { path: 'work-orders/:id/notes', component: WorkOrderNotes },
      { path: 'capacity', component: CapacityDashboard },
      { path: 'capacity/reservations', component: CapacityReservations },
      { path: 'connectivity', redirectTo: 'connectivity/carriers', pathMatch: 'full' },
      { path: 'connectivity/carriers', component: CarrierList },
      { path: 'connectivity/carriers/new', component: CarrierForm },
      { path: 'connectivity/carriers/:id/edit', component: CarrierForm },
      { path: 'connectivity/cross-connects', component: CrossConnectList },
      { path: 'connectivity/cross-connects/new', component: CrossConnectForm },
      { path: 'connectivity/cross-connects/:id/edit', component: CrossConnectForm },
      { path: 'environmental', redirectTo: 'environmental/readings', pathMatch: 'full' },
      { path: 'environmental/readings', component: ReadingList },
      { path: 'environmental/readings/new', component: ReadingForm },
      { path: 'environmental/incidents', component: IncidentList },
      { path: 'notifications', component: NotificationList },
      { path: 'users', component: UserList },
      { path: 'users/new', component: UserForm },
      { path: 'users/:id/edit', component: UserForm },
      { path: 'audit-logs', component: AuditLogList },
    ]
  }
];
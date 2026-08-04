import { Component, computed, OnInit, OnDestroy, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../features/notifications/services/notification.service';

interface MenuItem {
  label: string;
  path: string;
  roles: string[];
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.css'
})
export class Shell implements OnInit, OnDestroy {
  private readonly allMenuItems: MenuItem[] = [
    { label: 'Dashboard', path: '/dashboard', roles: ['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'FACILITIES_ENGINEER', 'SALES_MANAGER', 'COMPLIANCE_OFFICER', 'ADMIN'] },
    { label: 'Work Orders', path: '/work-orders', roles: ['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'] },
    { label: 'Infrastructure', path: '/infrastructure', roles: ['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'] },
    { label: 'Capacity Planning', path: '/capacity', roles: ['DCOPS_ENGINEER', 'ADMIN'] },
    { label: 'Colocation Customers', path: '/colocation', roles: ['SALES_MANAGER', 'ADMIN'] },
    { label: 'Environmental', path: '/environmental', roles: ['FACILITIES_ENGINEER', 'DCOPS_ENGINEER', 'ADMIN'] },
    { label: 'Connectivity', path: '/connectivity', roles: ['COLO_CUSTOMER', 'DCOPS_ENGINEER', 'ADMIN'] },
    { label: 'Users', path: '/users', roles: ['ADMIN'] },
    { label: 'Audit Logs', path: '/audit-logs', roles: ['COMPLIANCE_OFFICER', 'ADMIN'] }
  ];

  currentUser;
  visibleMenuItems;
  sidebarOpen = signal(false);
  private pollHandle: ReturnType<typeof setInterval> | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    public notificationService: NotificationService
  ) {
    this.currentUser = this.authService.currentUser;
    this.visibleMenuItems = computed(() => {
      const role = this.authService.role();
      if (!role) return [];
      return this.allMenuItems
        .filter(item => item.roles.includes(role))
        .map(item => {
          if (item.path === '/infrastructure' && role === 'COLO_CUSTOMER') {
            return { ...item, path: '/infrastructure/racks' };
          }
          return item;
        });
    });
  }

  ngOnInit(): void {
    this.refreshCount();
    this.pollHandle = setInterval(() => this.refreshCount(), 10000);
  }

  ngOnDestroy(): void {
    if (this.pollHandle) {
      clearInterval(this.pollHandle);
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen.set(!this.sidebarOpen());
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  private refreshCount(): void {
    const userId = this.authService.currentUser()?.userId;
    if (userId) {
      this.notificationService.refreshUnreadCount(userId);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
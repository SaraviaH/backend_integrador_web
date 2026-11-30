import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminApiService, AdminUserItem } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';
import { AdminFilterBarComponent, AdminFilterSelectConfig } from '../shared/admin-filter-bar.component';
import { AdminConfirmReasonModalComponent } from '../shared/admin-confirm-reason-modal.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, AdminFilterBarComponent, AdminConfirmReasonModalComponent],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Usuarios</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Gestión de Cuentas y Accesos
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Supervisa compradores B2B, proveedores y administradores ({{ filteredUsers().length }} de {{ users().length }}).
          </p>
        </div>

        <button
          type="button"
          (click)="loadUsers()"
          [disabled]="loading()"
          class="px-4 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-60 text-white text-xs font-semibold shrink-0 transition-colors"
        >
          {{ loading() ? 'Cargando...' : 'Refrescar' }}
        </button>
      </div>

      <app-admin-filter-bar
        searchPlaceholder="Buscar por nombre o correo..."
        [searchValue]="searchTerm()"
        [selects]="filterSelects"
        [selectValues]="{ rol: rolFilter(), estado: estadoFilter() }"
        (searchChange)="searchTerm.set($event)"
        (selectChange)="onFilterSelect($event)"
        (clearFilters)="clearFilters()"
      />

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadUsers()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading() && users().length === 0) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-3">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="h-10 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          }
        </div>
      } @else {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[700px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Usuario</th>
                  <th class="py-3 px-4">Rol</th>
                  <th class="py-3 px-4">Estado</th>
                  <th class="py-3 px-4">Registro</th>
                  <th class="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (user of filteredUsers(); track user.id) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                    <td class="py-3 px-4">
                      <p class="font-bold text-[#04202E] dark:text-white">{{ user.nombre }}</p>
                      <p class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">{{ user.correo }}</p>
                    </td>
                    <td class="py-3 px-4">
                      <span class="px-2 py-0.5 rounded bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[10px] font-bold text-[#0A3C55] dark:text-[#4FB3DA]">
                        {{ user.rol }}
                      </span>
                    </td>
                    <td class="py-3 px-4">
                      <span
                        [class]="statusBadgeClass(user.estado)"
                        class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
                      >
                        {{ user.estado }}
                      </span>
                    </td>
                    <td class="py-3 px-4 font-mono text-[11px] text-[#527588] dark:text-[#B8DFEF]">
                      {{ user.fechaRegistro | date:'dd/MM/yyyy' }}
                    </td>
                    <td class="py-3 px-4 text-right">
                      @if (!isAdmin(user)) {
                        @if (user.estado === 'ACTIVO') {
                          <button
                            type="button"
                            [disabled]="busyId() === user.id"
                            (click)="openBlockModal(user)"
                            class="px-2.5 py-1 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 disabled:opacity-50 text-[11px] font-semibold transition-colors"
                          >
                            Bloquear
                          </button>
                        } @else {
                          <button
                            type="button"
                            [disabled]="busyId() === user.id"
                            (click)="reactivateUser(user)"
                            class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-[11px] font-semibold transition-colors"
                          >
                            Activar
                          </button>
                        }
                      } @else {
                        <span class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">Protegido</span>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="py-10 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      No hay usuarios que coincidan con los filtros aplicados.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <app-admin-confirm-reason-modal
        [open]="blockModalUser() !== null"
        title="Bloquear cuenta de usuario"
        [description]="'La cuenta ' + (blockModalUser()?.correo || '') + ' pasará a estado BLOQUEADO y no podrá iniciar sesión.'"
        reasonLabel="Motivo de bloqueo"
        placeholder="Ej. RUC observado o incumplimiento de políticas B2B..."
        confirmLabel="Confirmar bloqueo"
        [requireReason]="false"
        [danger]="true"
        [busy]="busyId() !== null"
        (cancelled)="blockModalUser.set(null)"
        (confirmed)="confirmBlock($event)"
      />
    </section>
  `
})
export class AdminUsersComponent implements OnInit {
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public readonly users = signal<AdminUserItem[]>([]);
  public readonly loading = signal(false);
  public readonly errorMessage = signal<string | null>(null);
  public readonly busyId = signal<number | null>(null);
  public readonly blockModalUser = signal<AdminUserItem | null>(null);

  public readonly searchTerm = signal('');
  public readonly rolFilter = signal('');
  public readonly estadoFilter = signal('');

  public readonly filterSelects: AdminFilterSelectConfig[] = [
    {
      key: 'rol',
      label: 'Rol',
      options: [
        { value: 'ADMIN', label: 'ADMIN' },
        { value: 'PROVEEDOR', label: 'PROVEEDOR' },
        { value: 'CLIENTE', label: 'CLIENTE' }
      ]
    },
    {
      key: 'estado',
      label: 'Estado',
      options: [
        { value: 'ACTIVO', label: 'ACTIVO' },
        { value: 'INACTIVO', label: 'INACTIVO' },
        { value: 'BLOQUEADO', label: 'BLOQUEADO' }
      ]
    }
  ];

  public readonly filteredUsers = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const rol = this.rolFilter().trim().toUpperCase();
    const est = this.estadoFilter().trim().toUpperCase();
    return this.users().filter(u => {
      const matchSearch = !q || u.nombre.toLowerCase().includes(q) || u.correo.toLowerCase().includes(q);
      const matchRol = !rol || u.rol.toUpperCase().includes(rol);
      const matchEst = !est || u.estado.toUpperCase() === est;
      return matchSearch && matchRol && matchEst;
    });
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  public isAdmin(user: AdminUserItem): boolean {
    const r = (user.rol || '').toUpperCase();
    return r === 'ADMIN' || r === 'ROLE_ADMIN';
  }

  public onFilterSelect(ev: { key: string; value: string }): void {
    if (ev.key === 'rol') this.rolFilter.set(ev.value);
    if (ev.key === 'estado') this.estadoFilter.set(ev.value);
  }

  public clearFilters(): void {
    this.searchTerm.set('');
    this.rolFilter.set('');
    this.estadoFilter.set('');
  }

  public loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || err?.error?.message || 'No se pudieron cargar los usuarios.');
        this.loading.set(false);
      }
    });
  }

  public openBlockModal(user: AdminUserItem): void {
    this.blockModalUser.set(user);
  }

  public confirmBlock(motivo: string): void {
    const user = this.blockModalUser();
    if (!user) return;
    this.busyId.set(user.id);
    this.adminApi.updateUserStatus(user.id, 'BLOQUEADO', motivo || 'Bloqueado por administración').subscribe({
      next: (updated) => {
        this.users.update(list => list.map(u => (u.id === updated.id ? updated : u)));
        this.busyId.set(null);
        this.blockModalUser.set(null);
        this.toast.success('Cuenta bloqueada', `${updated.correo} ahora está BLOQUEADO.`);
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error('Error', err?.error?.mensaje || err?.error?.message || 'No se pudo bloquear al usuario.');
      }
    });
  }

  public reactivateUser(user: AdminUserItem): void {
    this.busyId.set(user.id);
    this.adminApi.updateUserStatus(user.id, 'ACTIVO', 'Reactivado por administración').subscribe({
      next: (updated) => {
        this.users.update(list => list.map(u => (u.id === updated.id ? updated : u)));
        this.busyId.set(null);
        this.toast.success('Cuenta reactivada', `${updated.correo} ahora está ACTIVO.`);
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error('Error', err?.error?.mensaje || err?.error?.message || 'No se pudo activar al usuario.');
      }
    });
  }

  public statusBadgeClass(estado: string): string {
    if (estado === 'ACTIVO') {
      return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60';
    }
    if (estado === 'INACTIVO') {
      return 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/60';
    }
    return 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60';
  }
}

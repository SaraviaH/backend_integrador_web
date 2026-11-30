import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApiService, AdminCategoryItem } from '../../../core/services/admin-api.service';
import { ToastStateService } from '../../../core/state/toast-state.service';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <section class="space-y-6">
      <nav aria-label="Ruta de navegación" class="flex items-center gap-2 text-xs text-[#527588] dark:text-[#B8DFEF]">
        <span>Administración</span>
        <span aria-hidden="true">/</span>
        <span class="font-semibold text-[#04202E] dark:text-white">Categorías y Subcategorías</span>
      </nav>

      <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-xl sm:text-2xl font-extrabold text-[#04202E] dark:text-white tracking-tight">
            Taxonomía de Hardware B2B
          </h1>
          <p class="text-xs sm:text-sm text-[#527588] dark:text-[#B8DFEF]">
            Administra categorías oficiales, subcategorías técnicas y disponibilidad comercial ({{ categories().length }} categorías).
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            (click)="loadCategories()"
            [disabled]="loading()"
            class="px-4 py-2.5 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA]"
          >
            Refrescar
          </button>
          <button
            type="button"
            (click)="openCreateModal()"
            class="px-4 py-2.5 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            + Nueva Categoría
          </button>
        </div>
      </div>

      @if (errorMessage()) {
        <div class="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 p-5 flex items-center justify-between gap-4">
          <p class="text-xs sm:text-sm font-medium text-rose-700 dark:text-rose-200">{{ errorMessage() }}</p>
          <button type="button" (click)="loadCategories()" class="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0">
            Reintentar
          </button>
        </div>
      }

      @if (loading() && categories().length === 0) {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] p-6 animate-pulse space-y-3">
          @for (n of [1, 2, 3, 4]; track n) {
            <div class="h-12 bg-[#E1F2FA] dark:bg-[#153F58] rounded-xl"></div>
          }
        </div>
      } @else {
        <div class="bg-white dark:bg-[#0F3043] rounded-2xl border border-[#CFE4EE] dark:border-[#1D4960] overflow-hidden shadow-sm">
          <div class="b2b-table-wrapper overflow-x-auto">
            <table class="b2b-table w-full min-w-[820px] text-left border-collapse text-xs">
              <thead>
                <tr class="bg-[#E1F2FA] dark:bg-[#114662] text-[#0A3C55] dark:text-[#BCE6FA] border-b-2 border-[#7CC5E6] dark:border-[#2C7DA3] text-[11px] font-extrabold uppercase tracking-wider">
                  <th class="py-3 px-4">Slug / Nombre</th>
                  <th class="py-3 px-4">Icono</th>
                  <th class="py-3 px-4">Subcategorías</th>
                  <th class="py-3 px-4 text-right">Productos</th>
                  <th class="py-3 px-4">Estado</th>
                  <th class="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#D8ECF6] dark:divide-[#1D4960]">
                @for (cat of categories(); track cat.id) {
                  <tr class="hover:bg-[#EBF6FC] dark:hover:bg-[#153F58] transition-colors">
                    <td class="py-3 px-4">
                      <p class="font-bold text-[#04202E] dark:text-white">{{ cat.nombre }}</p>
                      <p class="font-mono text-[11px] text-[#527588] dark:text-[#B8DFEF]">{{ cat.id }}</p>
                    </td>
                    <td class="py-3 px-4 font-mono text-[#0A3C55] dark:text-[#E1F2FA]">{{ cat.icono || 'Cpu' }}</td>
                    <td class="py-3 px-4">
                      <div class="flex flex-wrap gap-1 max-w-[280px]">
                        @for (sub of cat.subcategorias; track sub) {
                          <span class="px-2 py-0.5 rounded bg-[#F4F9FC] dark:bg-[#0A2535] border border-[#CFE4EE] dark:border-[#1D4960] text-[10px] text-[#0A3C55] dark:text-[#B8DFEF]">
                            {{ sub }}
                          </span>
                        } @empty {
                          <span class="text-[11px] text-[#527588] dark:text-[#B8DFEF]">Sin subcategorías</span>
                        }
                      </div>
                    </td>
                    <td class="py-3 px-4 text-right font-mono font-semibold text-[#04202E] dark:text-white">{{ cat.totalProductos }}</td>
                    <td class="py-3 px-4">
                      <span
                        [class]="cat.estado === 'ACTIVA'
                          ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-700'"
                        class="px-2 py-0.5 rounded-full border text-[10px] font-bold"
                      >
                        {{ cat.estado }}
                      </span>
                    </td>
                    <td class="py-3 px-4 text-right">
                      <div class="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          (click)="openEditModal(cat)"
                          class="px-2.5 py-1 rounded-lg border border-[#CFE4EE] dark:border-[#1D4960] hover:bg-[#E1F2FA] dark:hover:bg-[#153F58] text-[11px] font-semibold text-[#0A3C55] dark:text-[#E1F2FA]"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          [disabled]="busyId() === cat.id"
                          (click)="toggleStatus(cat)"
                          [class]="cat.estado === 'ACTIVA'
                            ? 'border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'"
                          class="px-2.5 py-1 rounded-lg disabled:opacity-50 text-[11px] font-semibold"
                        >
                          {{ cat.estado === 'ACTIVA' ? 'Desactivar' : 'Activar' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="py-10 text-center text-xs text-[#527588] dark:text-[#B8DFEF]">
                      No hay categorías registradas.
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }

      <!-- Modal Crear / Editar Categoría -->
      @if (modalOpen()) {
        <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04202E]/65 backdrop-blur-xs" role="dialog" aria-modal="true">
          <div class="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0F3043] border border-[#CFE4EE] dark:border-[#1D4960] shadow-2xl overflow-hidden">
            <div class="px-5 py-4 border-b border-[#CFE4EE] dark:border-[#1D4960] flex items-center justify-between">
              <h2 class="text-sm sm:text-base font-extrabold text-[#04202E] dark:text-white">
                {{ editingId() ? 'Editar Categoría' : 'Nueva Categoría B2B' }}
              </h2>
              <button type="button" (click)="closeModal()" class="p-1 rounded-lg text-[#527588] hover:text-[#04202E] dark:text-[#98D5EE]" aria-label="Cerrar">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form [formGroup]="form" (ngSubmit)="saveCategory()" class="p-5 space-y-4">
              @if (modalError()) {
                <div class="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-200">
                  {{ modalError() }}
                </div>
              }

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="cat-id" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1">Slug ID *</label>
                  <input
                    id="cat-id"
                    type="text"
                    formControlName="id"
                    placeholder="ej. networking"
                    class="w-full px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs font-mono text-[#04202E] dark:text-white disabled:opacity-60"
                  />
                  @if (form.get('id')?.invalid && form.get('id')?.touched) {
                    <p class="text-[11px] text-rose-600 mt-1">Usa solo minúsculas, números y guiones.</p>
                  }
                </div>

                <div>
                  <label for="cat-icono" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1">Icono</label>
                  <input
                    id="cat-icono"
                    type="text"
                    formControlName="icono"
                    placeholder="Cpu, Wifi, HardDrive..."
                    class="w-full px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label for="cat-nombre" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1">Nombre *</label>
                <input
                  id="cat-nombre"
                  type="text"
                  formControlName="nombre"
                  placeholder="Ej. Redes y Switches"
                  class="w-full px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white"
                />
              </div>

              <div>
                <label for="cat-desc" class="block text-xs font-bold text-[#04202E] dark:text-white mb-1">Descripción</label>
                <textarea
                  id="cat-desc"
                  rows="2"
                  formControlName="descripcion"
                  class="w-full px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white resize-none"
                ></textarea>
              </div>

              <!-- Subcategorías dinámicas -->
              <div class="space-y-2">
                <label class="block text-xs font-bold text-[#04202E] dark:text-white">Subcategorías</label>
                <div class="flex gap-2">
                  <input
                    type="text"
                    [(ngModel)]="newSubcategory"
                    [ngModelOptions]="{ standalone: true }"
                    (keydown.enter)="$event.preventDefault(); addSubcategory()"
                    placeholder="Agregar subcategoría (ej. Switches PoE)"
                    class="flex-1 px-3 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] bg-[#F4F9FC] dark:bg-[#0A2535] text-xs text-[#04202E] dark:text-white"
                  />
                  <button
                    type="button"
                    (click)="addSubcategory()"
                    class="px-3.5 py-2 rounded-xl bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-xs font-bold text-[#0A3C55] dark:text-[#4FB3DA]"
                  >
                    Añadir
                  </button>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  @for (sub of subcategoriesList(); track sub) {
                    <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E1F2FA] dark:bg-[#0A2535] border border-[#98D5EE] dark:border-[#1D4960] text-[11px] font-semibold text-[#0A3C55] dark:text-[#4FB3DA]">
                      <span>{{ sub }}</span>
                      <button type="button" (click)="removeSubcategory(sub)" class="hover:text-rose-600" aria-label="Quitar subcategoría">&times;</button>
                    </span>
                  }
                </div>
              </div>

              <div class="pt-3 border-t border-[#CFE4EE] dark:border-[#1D4960] flex justify-end gap-2">
                <button type="button" (click)="closeModal()" class="px-4 py-2 rounded-xl border border-[#CFE4EE] dark:border-[#1D4960] text-xs font-semibold text-[#0A3C55] dark:text-[#E1F2FA]">
                  Cancelar
                </button>
                <button
                  type="submit"
                  [disabled]="form.invalid || saving()"
                  class="px-5 py-2 rounded-xl bg-[#1786B4] hover:bg-[#0F5E83] disabled:opacity-50 text-white text-xs font-semibold"
                >
                  {{ saving() ? 'Guardando...' : (editingId() ? 'Guardar Cambios' : 'Crear Categoría') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </section>
  `
})
export class AdminCategoriesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly adminApi = inject(AdminApiService);
  private readonly toast = inject(ToastStateService);

  public readonly categories = signal<AdminCategoryItem[]>([]);
  public readonly loading = signal(false);
  public readonly errorMessage = signal<string | null>(null);
  public readonly busyId = signal<string | null>(null);

  public readonly modalOpen = signal(false);
  public readonly editingId = signal<string | null>(null);
  public readonly saving = signal(false);
  public readonly modalError = signal<string | null>(null);
  public readonly subcategoriesList = signal<string[]>([]);
  public newSubcategory = '';

  public form: FormGroup = this.fb.group({
    id: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
    nombre: ['', [Validators.required, Validators.minLength(2)]],
    icono: ['Cpu'],
    descripcion: ['']
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  public loadCategories(): void {
    this.loading.set(true);
    this.errorMessage.set(null);
    this.adminApi.getCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.mensaje || 'No se pudieron cargar las categorías.');
        this.loading.set(false);
      }
    });
  }

  public openCreateModal(): void {
    this.editingId.set(null);
    this.modalError.set(null);
    this.form.reset({ id: '', nombre: '', icono: 'Cpu', descripcion: '' });
    this.form.get('id')?.enable();
    this.subcategoriesList.set([]);
    this.newSubcategory = '';
    this.modalOpen.set(true);
  }

  public openEditModal(cat: AdminCategoryItem): void {
    this.editingId.set(cat.id);
    this.modalError.set(null);
    this.form.reset({ id: cat.id, nombre: cat.nombre, icono: cat.icono || 'Cpu', descripcion: cat.descripcion || '' });
    this.form.get('id')?.disable();
    this.subcategoriesList.set([...(cat.subcategorias || [])]);
    this.newSubcategory = '';
    this.modalOpen.set(true);
  }

  public closeModal(): void {
    this.modalOpen.set(false);
  }

  public addSubcategory(): void {
    const val = this.newSubcategory.trim();
    if (!val) return;
    if (!this.subcategoriesList().includes(val)) {
      this.subcategoriesList.update(list => [...list, val]);
    }
    this.newSubcategory = '';
  }

  public removeSubcategory(sub: string): void {
    this.subcategoriesList.update(list => list.filter(s => s !== sub));
  }

  public saveCategory(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const payload = {
      id: raw.id,
      nombre: raw.nombre,
      icono: raw.icono || 'Cpu',
      descripcion: raw.descripcion || '',
      subcategorias: this.subcategoriesList()
    };

    this.saving.set(true);
    this.modalError.set(null);
    const editId = this.editingId();
    const obs$ = editId
      ? this.adminApi.updateCategory(editId, payload)
      : this.adminApi.createCategory(payload);

    obs$.subscribe({
      next: (saved) => {
        if (editId) {
          this.categories.update(list => list.map(c => (c.id === saved.id ? saved : c)));
          this.toast.success('Categoría actualizada', `"${saved.nombre}" guardada correctamente.`);
        } else {
          this.categories.update(list => [...list, saved]);
          this.toast.success('Categoría creada', `"${saved.nombre}" agregada a la taxonomía B2B.`);
        }
        this.saving.set(false);
        this.modalOpen.set(false);
      },
      error: (err) => {
        this.saving.set(false);
        this.modalError.set(err?.error?.mensaje || err?.error?.message || 'Error al guardar la categoría (verifica si el slug ya existe).');
      }
    });
  }

  public toggleStatus(cat: AdminCategoryItem): void {
    const nextEstado: 'ACTIVA' | 'INACTIVA' = cat.estado === 'ACTIVA' ? 'INACTIVA' : 'ACTIVA';
    this.busyId.set(cat.id);
    this.adminApi.updateCategoryStatus(cat.id, nextEstado).subscribe({
      next: (updated) => {
        this.categories.update(list => list.map(c => (c.id === updated.id ? updated : c)));
        this.busyId.set(null);
        this.toast.success('Estado actualizado', `La categoría "${updated.nombre}" ahora está ${updated.estado}.`);
      },
      error: (err) => {
        this.busyId.set(null);
        this.toast.error('Operación bloqueada', err?.error?.mensaje || 'No se pudo cambiar el estado de la categoría.');
      }
    });
  }
}

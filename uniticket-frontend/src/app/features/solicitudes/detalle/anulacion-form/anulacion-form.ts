import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { filter, switchMap, tap } from 'rxjs';

import { TicketDetalle } from '../../../../core/models/ticket';
import { ToastService } from '../../../../core/services/toast.service';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/ui/confirm-dialog/confirm-dialog';
import { TicketService } from '../../data/ticket.service';

@Component({
  selector: 'ut-anulacion-form',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatIconModule],
  templateUrl: './anulacion-form.html',
  styleUrl: './anulacion-form.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnulacionForm {
  private fb = inject(NonNullableFormBuilder);
  private dialog = inject(MatDialog);
  private tickets = inject(TicketService);
  private toast = inject(ToastService);

  readonly ticket = input.required<TicketDetalle>();
  readonly anulado = output<TicketDetalle>();

  protected readonly enviando = signal(false);

  protected readonly form = this.fb.group({
    sComentario: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
  });

  protected enviar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const t = this.ticket();
    const data: ConfirmDialogData = {
      titulo: `¿Anular ${t.sNum_Ticket}?`,
      mensaje: 'La solicitud se cerrará y no podrás reactivarla.',
      confirmar: 'Sí, anular',
      icono: 'block',
      peligro: true,
    };
    this.dialog
      .open(ConfirmDialog, { data, width: '430px' })
      .afterClosed()
      .pipe(
        filter(Boolean),
        tap(() => this.enviando.set(true)),
        switchMap(() =>
          this.tickets.anular(t.nId_Ticket, { sComentario: this.form.getRawValue().sComentario.trim() }),
        ),
      )
      .subscribe({
        next: detalle => {
          this.enviando.set(false);
          this.toast.ok(`${t.sNum_Ticket} fue anulada.`);
          this.anulado.emit(detalle);
        },
        error: (e: HttpErrorResponse) => {
          this.enviando.set(false);
          this.toast.error(e.error?.message ?? 'No se pudo anular la solicitud');
        },
      });
  }
}

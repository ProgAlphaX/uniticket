import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';

import { ToastService } from '../../../../core/services/toast.service';
import { TicketService } from '../../data/ticket.service';
import { TICKETS, detalle } from '../../testing-data';
import { AnulacionForm } from './anulacion-form';

describe('AnulacionForm', () => {
  let tickets: jasmine.SpyObj<TicketService>;
  let dialog: jasmine.SpyObj<MatDialog>;
  let fixture: ComponentFixture<AnulacionForm>;

  function enviarCon(confirmado: boolean): void {
    dialog.open.and.returnValue({ afterClosed: () => of(confirmado) } as never);
    fixture.componentInstance['form'].setValue({ sComentario: 'Ya no necesito el trámite' });
    fixture.componentInstance['enviar']();
  }

  beforeEach(() => {
    tickets = jasmine.createSpyObj<TicketService>('TicketService', ['anular']);
    tickets.anular.and.returnValue(of(detalle(TICKETS[0])));
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open']);
    TestBed.configureTestingModule({
      imports: [AnulacionForm],
      providers: [
        { provide: TicketService, useValue: tickets },
        { provide: ToastService, useValue: jasmine.createSpyObj<ToastService>('ToastService', ['ok', 'error']) },
      ],
    });
    TestBed.overrideProvider(MatDialog, { useValue: dialog });
    fixture = TestBed.createComponent(AnulacionForm);
    fixture.componentRef.setInput('ticket', detalle(TICKETS[0]));
    fixture.detectChanges();
  });

  it('anula la solicitud cuando se confirma', () => {
    enviarCon(true);

    expect(tickets.anular).toHaveBeenCalledWith(1, { sComentario: 'Ya no necesito el trámite' });
  });

  it('no anula si se cancela la confirmación', () => {
    enviarCon(false);

    expect(tickets.anular).not.toHaveBeenCalled();
  });
});

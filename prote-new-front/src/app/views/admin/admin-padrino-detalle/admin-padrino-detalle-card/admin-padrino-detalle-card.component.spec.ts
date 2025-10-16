import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPadrinoDetalleCardComponent } from './admin-padrino-detalle-card.component';

describe('AdminPadrinoDetalleCardComponent', () => {
  let component: AdminPadrinoDetalleCardComponent;
  let fixture: ComponentFixture<AdminPadrinoDetalleCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPadrinoDetalleCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPadrinoDetalleCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

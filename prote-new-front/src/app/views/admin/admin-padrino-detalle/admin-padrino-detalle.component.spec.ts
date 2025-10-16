import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPadrinoDetalleComponent } from './admin-padrino-detalle.component';

describe('AdminPadrinoDetalleComponent', () => {
  let component: AdminPadrinoDetalleComponent;
  let fixture: ComponentFixture<AdminPadrinoDetalleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPadrinoDetalleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPadrinoDetalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

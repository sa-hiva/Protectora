import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFichaApadrinamientoComponent } from './admin-ficha-apadrinamiento.component';

describe('AdminFichaApadrinamientoComponent', () => {
  let component: AdminFichaApadrinamientoComponent;
  let fixture: ComponentFixture<AdminFichaApadrinamientoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFichaApadrinamientoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFichaApadrinamientoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

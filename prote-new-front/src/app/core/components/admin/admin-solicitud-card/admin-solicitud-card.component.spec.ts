import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSolicitudCardComponent } from './admin-solicitud-card.component';

describe('AdminSolicitudCardComponent', () => {
  let component: AdminSolicitudCardComponent;
  let fixture: ComponentFixture<AdminSolicitudCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSolicitudCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSolicitudCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

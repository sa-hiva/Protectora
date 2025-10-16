import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSolicitudCardContainerComponent } from './admin-solicitud-card-container.component';

describe('AdminSolicitudCardContainerComponent', () => {
  let component: AdminSolicitudCardContainerComponent;
  let fixture: ComponentFixture<AdminSolicitudCardContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminSolicitudCardContainerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSolicitudCardContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

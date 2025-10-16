import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminConfirmacionModalComponent } from './admin-confirmacion-modal.component';

describe('AdminConfirmacionModalComponent', () => {
  let component: AdminConfirmacionModalComponent;
  let fixture: ComponentFixture<AdminConfirmacionModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminConfirmacionModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminConfirmacionModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

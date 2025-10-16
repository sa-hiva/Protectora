import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFichaNewComponent } from './admin-ficha-new.component';

describe('AdminFichaNewComponent', () => {
  let component: AdminFichaNewComponent;
  let fixture: ComponentFixture<AdminFichaNewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFichaNewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFichaNewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

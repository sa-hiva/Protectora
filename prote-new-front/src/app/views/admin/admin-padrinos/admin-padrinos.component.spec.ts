import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPadrinosComponent } from './admin-padrinos.component';

describe('AdminPadrinosComponent', () => {
  let component: AdminPadrinosComponent;
  let fixture: ComponentFixture<AdminPadrinosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPadrinosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPadrinosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

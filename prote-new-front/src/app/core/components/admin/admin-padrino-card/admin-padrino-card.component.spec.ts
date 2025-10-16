import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminPadrinoCardComponent } from './admin-padrino-card.component';

describe('AdminPadrinoCardComponent', () => {
  let component: AdminPadrinoCardComponent;
  let fixture: ComponentFixture<AdminPadrinoCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPadrinoCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminPadrinoCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CajaLogrosComponent } from './caja-logros.component';

describe('CajaLogrosComponent', () => {
  let component: CajaLogrosComponent;
  let fixture: ComponentFixture<CajaLogrosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CajaLogrosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CajaLogrosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

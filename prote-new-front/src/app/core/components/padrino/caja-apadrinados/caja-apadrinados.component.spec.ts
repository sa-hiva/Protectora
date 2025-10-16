import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CajaApadrinadosComponent } from './caja-apadrinados.component';

describe('CajaApadrinadosComponent', () => {
  let component: CajaApadrinadosComponent;
  let fixture: ComponentFixture<CajaApadrinadosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CajaApadrinadosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CajaApadrinadosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

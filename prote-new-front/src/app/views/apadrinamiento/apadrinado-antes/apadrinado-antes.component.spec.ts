import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApadrinadoAntesComponent } from './apadrinado-antes.component';

describe('ApadrinadoAntesComponent', () => {
  let component: ApadrinadoAntesComponent;
  let fixture: ComponentFixture<ApadrinadoAntesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApadrinadoAntesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApadrinadoAntesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

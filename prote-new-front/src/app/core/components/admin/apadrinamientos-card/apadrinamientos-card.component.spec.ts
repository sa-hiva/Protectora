import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApadrinamientosCardComponent } from './apadrinamientos-card.component';

describe('ApadrinamientosCardComponent', () => {
  let component: ApadrinamientosCardComponent;
  let fixture: ComponentFixture<ApadrinamientosCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApadrinamientosCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApadrinamientosCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

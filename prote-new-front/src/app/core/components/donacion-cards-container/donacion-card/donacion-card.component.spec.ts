import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DonacionCardComponent } from './donacion-card.component';

describe('DonacionCardComponent', () => {
  let component: DonacionCardComponent;
  let fixture: ComponentFixture<DonacionCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonacionCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DonacionCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

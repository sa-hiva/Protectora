import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApadrinamientoCardComponent } from './apadrinamiento-card.component';

describe('ApadrinamientoCardComponent', () => {
  let component: ApadrinamientoCardComponent;
  let fixture: ComponentFixture<ApadrinamientoCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApadrinamientoCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApadrinamientoCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PadrinoCardComponent } from './padrino-card.component';

describe('PadrinoCardComponent', () => {
  let component: PadrinoCardComponent;
  let fixture: ComponentFixture<PadrinoCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PadrinoCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PadrinoCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiniAnimalCardComponent } from './mini-animal-card.component';

describe('MiniAnimalCardComponent', () => {
  let component: MiniAnimalCardComponent;
  let fixture: ComponentFixture<MiniAnimalCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiniAnimalCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MiniAnimalCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

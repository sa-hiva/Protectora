import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnimalesGridComponent } from './animales-grid.component';

describe('AnimalesGridComponent', () => {
  let component: AnimalesGridComponent;
  let fixture: ComponentFixture<AnimalesGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnimalesGridComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnimalesGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

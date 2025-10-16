import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalAvataresComponent } from './modal-avatares.component';

describe('ModalAvataresComponent', () => {
  let component: ModalAvataresComponent;
  let fixture: ComponentFixture<ModalAvataresComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalAvataresComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalAvataresComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

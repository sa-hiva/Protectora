import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContenedorScrollComponent } from './contenedor-scroll.component';

describe('ContenedorScrollComponent', () => {
  let component: ContenedorScrollComponent;
  let fixture: ComponentFixture<ContenedorScrollComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContenedorScrollComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContenedorScrollComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

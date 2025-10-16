import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificarApadrinamientosComponent } from './modificar-apadrinamientos.component';

describe('ModificarApadrinamientosComponent', () => {
  let component: ModificarApadrinamientosComponent;
  let fixture: ComponentFixture<ModificarApadrinamientosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModificarApadrinamientosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificarApadrinamientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

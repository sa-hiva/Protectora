import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArchivoAdopcionesComponent } from './archivo-adopciones.component';

describe('ArchivoAdopcionesComponent', () => {
  let component: ArchivoAdopcionesComponent;
  let fixture: ComponentFixture<ArchivoAdopcionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArchivoAdopcionesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArchivoAdopcionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

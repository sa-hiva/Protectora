import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EliminarApadrinamientosComponent } from './eliminar-apadrinamientos.component';

describe('EliminarApadrinamientosComponent', () => {
  let component: EliminarApadrinamientosComponent;
  let fixture: ComponentFixture<EliminarApadrinamientosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EliminarApadrinamientosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EliminarApadrinamientosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

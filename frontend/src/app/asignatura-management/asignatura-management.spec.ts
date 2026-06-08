import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsignaturaManagement } from './asignatura-management';

describe('AsignaturaManagement', () => {
  let component: AsignaturaManagement;
  let fixture: ComponentFixture<AsignaturaManagement>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AsignaturaManagement],
    }).compileComponents();

    fixture = TestBed.createComponent(AsignaturaManagement);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

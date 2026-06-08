import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcademicParameters } from './academic-parameters';

describe('AcademicParameters', () => {
  let component: AcademicParameters;
  let fixture: ComponentFixture<AcademicParameters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AcademicParameters],
    }).compileComponents();

    fixture = TestBed.createComponent(AcademicParameters);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

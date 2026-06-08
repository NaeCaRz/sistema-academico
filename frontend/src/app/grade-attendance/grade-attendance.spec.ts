import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GradeAttendance } from './grade-attendance';

describe('GradeAttendance', () => {
  let component: GradeAttendance;
  let fixture: ComponentFixture<GradeAttendance>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GradeAttendance],
    }).compileComponents();

    fixture = TestBed.createComponent(GradeAttendance);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

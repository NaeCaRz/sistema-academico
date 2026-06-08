import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ObservacionManagementComponent } from './observacion-management';

describe('ObservacionManagement', () => {
  let component: ObservacionManagementComponent;
  let fixture: ComponentFixture<ObservacionManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ObservacionManagementComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ObservacionManagementComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

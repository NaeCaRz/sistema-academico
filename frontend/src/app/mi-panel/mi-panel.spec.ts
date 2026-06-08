import { ComponentFixture, TestBed } from '@angular/core/testing';

import { miPanel } from './mi-panel';

describe('miPanel', () => {
  let component: miPanel;
  let fixture: ComponentFixture<miPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [miPanel],
    }).compileComponents();

    fixture = TestBed.createComponent(miPanel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssesmentConclusionComponent } from './assesment-conclusion.component';

describe('AssesmentConclusionComponent', () => {
  let component: AssesmentConclusionComponent;
  let fixture: ComponentFixture<AssesmentConclusionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AssesmentConclusionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AssesmentConclusionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

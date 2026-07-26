import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IndividualSurveyorRegistrationComponent } from './individual-surveyor-registration.component';

describe('IndividualSurveyorRegistrationComponent', () => {
  let component: IndividualSurveyorRegistrationComponent;
  let fixture: ComponentFixture<IndividualSurveyorRegistrationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ IndividualSurveyorRegistrationComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IndividualSurveyorRegistrationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

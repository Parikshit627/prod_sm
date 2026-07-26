import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WizardLetterComponent } from './wizard-letter.component';

describe('WizardLetterComponent', () => {
  let component: WizardLetterComponent;
  let fixture: ComponentFixture<WizardLetterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ WizardLetterComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WizardLetterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhotoWizardComponent } from './photo-wizard.component';

describe('PhotoWizardComponent', () => {
  let component: PhotoWizardComponent;
  let fixture: ComponentFixture<PhotoWizardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PhotoWizardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PhotoWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ShareWizardComponent } from './share-wizard.component';

describe('ShareWizardComponent', () => {
  let component: ShareWizardComponent;
  let fixture: ComponentFixture<ShareWizardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ShareWizardComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ShareWizardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

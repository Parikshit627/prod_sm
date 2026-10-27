import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AiPhotoAnalysisComponent } from './ai-photo-analysis.component';

describe('AiPhotoAnalysisComponent', () => {
  let component: AiPhotoAnalysisComponent;
  let fixture: ComponentFixture<AiPhotoAnalysisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AiPhotoAnalysisComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AiPhotoAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

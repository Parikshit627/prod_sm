import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentAiExtractComponent } from './document-ai-extract.component';

describe('DocumentAiExtractComponent', () => {
  let component: DocumentAiExtractComponent;
  let fixture: ComponentFixture<DocumentAiExtractComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DocumentAiExtractComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentAiExtractComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

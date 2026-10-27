import { TestBed } from '@angular/core/testing';

import { DocumentAiService } from './document-ai.service';

describe('DocumentAiService', () => {
  let service: DocumentAiService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DocumentAiService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
